import { useCallback, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import EventSource from 'react-native-sse';
import {
  CHAT_STREAM_URL,
  Choice,
  StreamEvent,
  StreamMode,
  StreamRequestBody,
} from '../../services/api';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  addSegment,
  appendChunk,
  clearSessionMessages,
  completeScene,
  SceneSegment,
  setSceneChoices,
  setStreamError,
  setStreaming,
  startScene,
  StoryScene,
} from '../../store/messageSlice';
import { flushPendingDrafts } from '../../store/persistenceMiddleware';
import { touchSession } from '../../store/sessionSlice';

export type { SceneSegment, StoryScene };

const EMPTY_SCENES: StoryScene[] = [];
const EMPTY_CHOICES: Choice[] = [];

const SEND_COOLDOWN_MS = 450;
const STREAM_IDLE_TIMEOUT_MS = 6000;
const MAX_SEEN_EVENT_IDS = 1000;

interface FailedTurn {
  body: Omit<StreamRequestBody, 'sessionId'>;
  turnId: string;
  actionLabel: string;
}

export interface UseStoryStreamResult {
  scenes: StoryScene[];
  choices: Choice[];
  activeSpeakerId: string | null;
  activeSpeakerName: string | null;
  isStreaming: boolean;
  error: string | null;
  canRetry: boolean;
  startStream: (
    body: Omit<StreamRequestBody, 'sessionId'>,
    actionLabel?: string,
    isRetry?: boolean,
  ) => boolean;
  retryLastTurn: (modeOverride?: StreamMode) => void;
  stopStream: () => void;
  resetStream: () => void;
}

export function useStoryStream(sessionId: string): UseStoryStreamResult {
  const dispatch = useAppDispatch();

  const scenes = useAppSelector(
    state => state.message.scenesBySession[sessionId] ?? EMPTY_SCENES,
  );
  const choices = useAppSelector(
    state => state.message.choicesBySession[sessionId] ?? EMPTY_CHOICES,
  );
  const activeSpeakerId = useAppSelector(
    state => state.message.activeSpeakerIdBySession[sessionId] ?? null,
  );
  const activeSpeakerName = useAppSelector(
    state => state.message.activeSpeakerNameBySession[sessionId] ?? null,
  );
  const isStreaming = useAppSelector(
    state => state.message.isStreamingBySession[sessionId] ?? false,
  );
  const error = useAppSelector(
    state => state.message.errorBySession[sessionId] ?? null,
  );

  const sourceRef = useRef<EventSource | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seenEventIdsRef = useRef<Set<string>>(new Set());
  const activeSceneIdRef = useRef<string | null>(null);
  const activeSegmentIdRef = useRef<string | null>(null);
  const receivedDoneRef = useRef(false);
  const lastSendAtRef = useRef(0);
  const failedTurnRef = useRef<FailedTurn | null>(null);

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const closeSource = useCallback(() => {
    clearIdleTimer();
    if (sourceRef.current) {
      sourceRef.current.removeAllEventListeners();
      sourceRef.current.close();
      sourceRef.current = null;
    }
  }, [clearIdleTimer]);

  const markEventSeen = useCallback((eventId: string) => {
    const seen = seenEventIdsRef.current;
    if (seen.has(eventId)) {
      return false;
    }
    if (seen.size >= MAX_SEEN_EVENT_IDS) {
      const oldest = seen.values().next().value;
      if (oldest !== undefined) {
        seen.delete(oldest);
      }
    }
    seen.add(eventId);
    return true;
  }, []);

  const failActiveStream = useCallback(
    (message: string) => {
      closeSource();
      if (activeSceneIdRef.current) {
        dispatch(
          completeScene({
            sessionId,
            sceneId: activeSceneIdRef.current,
            status: 'error',
          }),
        );
        activeSceneIdRef.current = null;
      }
      activeSegmentIdRef.current = null;
      dispatch(setStreamError({ sessionId, error: message }));
      dispatch(setStreaming({ sessionId, isStreaming: false }));
    },
    [closeSource, dispatch, sessionId],
  );

  const stopStream = useCallback(() => {
    closeSource();
    if (activeSceneIdRef.current) {
      dispatch(
        completeScene({
          sessionId,
          sceneId: activeSceneIdRef.current,
          status: 'stopped',
        }),
      );
      activeSceneIdRef.current = null;
    }
    activeSegmentIdRef.current = null;
    dispatch(setStreaming({ sessionId, isStreaming: false }));
  }, [closeSource, dispatch, sessionId]);

  const resetStream = useCallback(() => {
    stopStream();
    seenEventIdsRef.current.clear();
    failedTurnRef.current = null;
    activeSceneIdRef.current = null;
    dispatch(clearSessionMessages(sessionId));
  }, [dispatch, sessionId, stopStream]);

  const startStream = useCallback(
    (
      body: Omit<StreamRequestBody, 'sessionId'>,
      actionLabel = 'Story Start',
      isRetry = false,
    ): boolean => {
      const now = Date.now();
      if (!isRetry && now - lastSendAtRef.current < SEND_COOLDOWN_MS) {
        return false;
      }
      lastSendAtRef.current = now;

      stopStream();

      const turnId =
        isRetry && body.turnId ? body.turnId : body.turnId ?? `turn_${now}`;
      const requestBody: StreamRequestBody = {
        ...body,
        sessionId,
        turnId,
      };

      activeSceneIdRef.current = turnId;
      activeSegmentIdRef.current = null;
      receivedDoneRef.current = false;
      failedTurnRef.current = { body, turnId, actionLabel };

      dispatch(
        startScene({
          sessionId,
          sceneId: turnId,
          actionLabel,
        }),
      );
      dispatch(touchSession(sessionId));

      const resetIdleWatchdog = () => {
        clearIdleTimer();
        idleTimerRef.current = setTimeout(() => {
          if (!receivedDoneRef.current && activeSceneIdRef.current === turnId) {
            failActiveStream('Connection dropped mid-stream');
          }
        }, STREAM_IDLE_TIMEOUT_MS);
      };

      const es = new EventSource(CHAT_STREAM_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        pollingInterval: 0,
        timeoutBeforeConnection: 0,
      });

      sourceRef.current = es;
      resetIdleWatchdog();

      es.addEventListener('open', () => {
        resetIdleWatchdog();
      });

      es.addEventListener('message', event => {
        if (!event.data) {
          return;
        }

        let payload: StreamEvent;
        try {
          payload = JSON.parse(event.data) as StreamEvent;
        } catch {
          return;
        }

        // Drop stale or unrelated events from another session or turn.
        const targetSceneId = activeSceneIdRef.current;
        if (
          !targetSceneId ||
          payload.sessionId !== sessionId ||
          payload.turnId !== targetSceneId
        ) {
          return;
        }

        resetIdleWatchdog();

        // Ignore duplicate SSE events (e.g. server mode: "duplicate").
        if (!markEventSeen(payload.eventId)) {
          return;
        }

        if (payload.type === 'speaker') {
          const newSegmentId = payload.eventId;
          activeSegmentIdRef.current = newSegmentId;

          dispatch(
            addSegment({
              sessionId,
              sceneId: targetSceneId,
              segment: {
                id: newSegmentId,
                speakerId: payload.speaker.id,
                speakerName: payload.speaker.name,
                speakerRole: payload.speaker.role,
                speakerAvatar: payload.speaker.avatar,
                text: '',
              },
            }),
          );
        } else if (payload.type === 'chunk') {
          const targetSegmentId = activeSegmentIdRef.current;
          if (!targetSegmentId) {
            return;
          }

          dispatch(
            appendChunk({
              sessionId,
              sceneId: targetSceneId,
              segmentId: targetSegmentId,
              text: payload.text,
            }),
          );
        } else if (payload.type === 'choices') {
          dispatch(
            setSceneChoices({
              sessionId,
              sceneId: targetSceneId,
              choices: payload.choices,
            }),
          );
        } else if (payload.type === 'done') {
          receivedDoneRef.current = true;
          failedTurnRef.current = null;
          clearIdleTimer();
          dispatch(
            completeScene({
              sessionId,
              sceneId: targetSceneId,
              status: 'done',
            }),
          );
          activeSceneIdRef.current = null;
          closeSource();
          dispatch(setStreaming({ sessionId, isStreaming: false }));
        }
      });

      es.addEventListener('error', event => {
        if (receivedDoneRef.current) {
          return;
        }
        let message = 'Stream connection error';
        if (event.type === 'error' && event.message) {
          try {
            const parsed = JSON.parse(event.message) as { error?: string };
            message = parsed.error || event.message;
          } catch {
            message = event.message;
          }
        } else if (event.type === 'timeout') {
          message = 'Stream timed out';
        }
        failActiveStream(message);
      });

      return true;
    },
    [
      clearIdleTimer,
      closeSource,
      dispatch,
      failActiveStream,
      markEventSeen,
      sessionId,
      stopStream,
    ],
  );

  const retryLastTurn = useCallback(
    (modeOverride?: StreamMode) => {
      const failed = failedTurnRef.current;
      if (!failed) {
        return;
      }
      startStream(
        {
          ...failed.body,
          turnId: failed.turnId,
          ...(modeOverride ? { mode: modeOverride } : {}),
        },
        failed.actionLabel,
        true,
      );
    },
    [startStream],
  );

  // Clear dedupe cache when switching sessions.
  useEffect(() => {
    seenEventIdsRef.current.clear();
    failedTurnRef.current = null;
  }, [sessionId]);

  // Pause active streams and flush drafts when app goes to background.
  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        flushPendingDrafts();
        if (activeSceneIdRef.current && sourceRef.current) {
          stopStream();
        }
      }
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );

    return () => {
      subscription.remove();
    };
  }, [stopStream]);

  // Complete cleanup on unmount or session switch.
  useEffect(() => {
    return () => {
      flushPendingDrafts();
      closeSource();
      activeSceneIdRef.current = null;
      activeSegmentIdRef.current = null;
      dispatch(setStreaming({ sessionId, isStreaming: false }));
    };
  }, [closeSource, dispatch, sessionId]);

  return {
    scenes,
    choices,
    activeSpeakerId,
    activeSpeakerName,
    isStreaming,
    error,
    canRetry: failedTurnRef.current !== null,
    startStream,
    retryLastTurn,
    stopStream,
    resetStream,
  };
}
