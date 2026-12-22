import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Choice } from '../services/api';

export interface SceneSegment {
  id: string;
  speakerId: string;
  speakerName: string;
  speakerRole: 'narrator' | 'character';
  speakerAvatar: string;
  text: string;
}

export const MAX_SCENE_CHOICES = 3;

export type SceneStatus = 'streaming' | 'done' | 'stopped' | 'error';

export interface StoryScene {
  id: string;
  sceneNumber: number;
  actionLabel: string;
  segments: SceneSegment[];
  choices: Choice[];
  isDone: boolean;
  status: SceneStatus;
}

export interface MessageState {
  scenesBySession: Record<string, StoryScene[]>;
  choicesBySession: Record<string, Choice[]>;
  draftsBySession: Record<string, string>;
  activeSpeakerIdBySession: Record<string, string | null>;
  activeSpeakerNameBySession: Record<string, string | null>;
  isStreamingBySession: Record<string, boolean>;
  errorBySession: Record<string, string | null>;
}

const initialState: MessageState = {
  scenesBySession: {},
  choicesBySession: {},
  draftsBySession: {},
  activeSpeakerIdBySession: {},
  activeSpeakerNameBySession: {},
  isStreamingBySession: {},
  errorBySession: {},
};

const messageSlice = createSlice({
  name: 'message',
  initialState,
  reducers: {
    startScene(
      state,
      action: PayloadAction<{
        sessionId: string;
        sceneId: string;
        actionLabel: string;
      }>,
    ) {
      const { sessionId, sceneId, actionLabel } = action.payload;
      const list = state.scenesBySession[sessionId] ?? [];
      const existing = list.find(s => s.id === sceneId);
      if (existing) {
        existing.actionLabel = actionLabel;
        existing.segments = [];
        existing.choices = [];
        existing.isDone = false;
        existing.status = 'streaming';
      } else {
        list.push({
          id: sceneId,
          sceneNumber: list.length + 1,
          actionLabel,
          segments: [],
          choices: [],
          isDone: false,
          status: 'streaming',
        });
      }
      state.scenesBySession[sessionId] = list;
      state.choicesBySession[sessionId] = [];
      state.errorBySession[sessionId] = null;
      state.isStreamingBySession[sessionId] = true;
    },
    addSegment(
      state,
      action: PayloadAction<{
        sessionId: string;
        sceneId: string;
        segment: SceneSegment;
      }>,
    ) {
      const { sessionId, sceneId, segment } = action.payload;
      const scenes = state.scenesBySession[sessionId];
      if (!scenes) {
        return;
      }
      const scene = scenes.find(s => s.id === sceneId);
      if (!scene) {
        return;
      }
      scene.segments.push(segment);
      state.activeSpeakerIdBySession[sessionId] = segment.speakerId;
      state.activeSpeakerNameBySession[sessionId] = segment.speakerName;
    },
    appendChunk(
      state,
      action: PayloadAction<{
        sessionId: string;
        sceneId: string;
        segmentId: string;
        text: string;
      }>,
    ) {
      const { sessionId, sceneId, segmentId, text } = action.payload;
      const scenes = state.scenesBySession[sessionId];
      if (!scenes) {
        return;
      }
      const scene = scenes.find(s => s.id === sceneId);
      if (!scene) {
        return;
      }
      const segment = scene.segments.find(seg => seg.id === segmentId);
      if (!segment) {
        return;
      }
      segment.text += text;
    },
    setSceneChoices(
      state,
      action: PayloadAction<{
        sessionId: string;
        sceneId: string;
        choices: Choice[];
      }>,
    ) {
      const { sessionId, sceneId, choices } = action.payload;
      const limitedChoices = choices.slice(0, MAX_SCENE_CHOICES);
      state.choicesBySession[sessionId] = limitedChoices;
      const scenes = state.scenesBySession[sessionId];
      if (!scenes) {
        return;
      }
      const scene = scenes.find(s => s.id === sceneId);
      if (scene) {
        scene.choices = limitedChoices;
      }
    },
    completeScene(
      state,
      action: PayloadAction<{
        sessionId: string;
        sceneId: string;
        status?: Exclude<SceneStatus, 'streaming'>;
      }>,
    ) {
      const { sessionId, sceneId, status = 'done' } = action.payload;
      const scenes = state.scenesBySession[sessionId];
      if (scenes) {
        const scene = scenes.find(s => s.id === sceneId);
        if (scene) {
          scene.isDone = true;
          scene.status = status;
        }
      }
      state.activeSpeakerIdBySession[sessionId] = null;
      state.activeSpeakerNameBySession[sessionId] = null;
      state.isStreamingBySession[sessionId] = false;
    },
    setStreaming(
      state,
      action: PayloadAction<{ sessionId: string; isStreaming: boolean }>,
    ) {
      const { sessionId, isStreaming } = action.payload;
      state.isStreamingBySession[sessionId] = isStreaming;
      if (!isStreaming) {
        state.activeSpeakerIdBySession[sessionId] = null;
        state.activeSpeakerNameBySession[sessionId] = null;
      }
    },
    setStreamError(
      state,
      action: PayloadAction<{ sessionId: string; error: string | null }>,
    ) {
      state.errorBySession[action.payload.sessionId] = action.payload.error;
    },
    setDraft(
      state,
      action: PayloadAction<{ sessionId: string; text: string }>,
    ) {
      const { sessionId, text } = action.payload;
      if (!text) {
        delete state.draftsBySession[sessionId];
      } else {
        state.draftsBySession[sessionId] = text;
      }
    },
    clearDraft(state, action: PayloadAction<string>) {
      delete state.draftsBySession[action.payload];
    },
    hydrateMessages(
      state,
      action: PayloadAction<{
        scenesBySession: Record<string, StoryScene[]>;
        choicesBySession: Record<string, Choice[]>;
        draftsBySession: Record<string, string>;
      }>,
    ) {
      state.scenesBySession = action.payload.scenesBySession;
      state.choicesBySession = action.payload.choicesBySession;
      state.draftsBySession = action.payload.draftsBySession;
      state.activeSpeakerIdBySession = {};
      state.activeSpeakerNameBySession = {};
      state.isStreamingBySession = {};
      state.errorBySession = {};
    },
    clearSessionMessages(state, action: PayloadAction<string>) {
      const sessionId = action.payload;
      delete state.scenesBySession[sessionId];
      delete state.choicesBySession[sessionId];
      delete state.draftsBySession[sessionId];
      delete state.activeSpeakerIdBySession[sessionId];
      delete state.activeSpeakerNameBySession[sessionId];
      delete state.isStreamingBySession[sessionId];
      delete state.errorBySession[sessionId];
    },
  },
});

export const {
  startScene,
  addSegment,
  appendChunk,
  setSceneChoices,
  completeScene,
  setStreaming,
  setStreamError,
  setDraft,
  clearDraft,
  hydrateMessages,
  clearSessionMessages,
} = messageSlice.actions;

export default messageSlice.reducer;
