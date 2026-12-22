import {createListenerMiddleware} from '@reduxjs/toolkit';
import {
  clearSessionDataInDb,
  deleteSessionFromDb,
  saveChoices,
  saveDraft,
  touchSessionInDb,
  upsertScene,
  upsertSession,
} from '../services/database';
import {
  clearDraft,
  clearSessionMessages,
  completeScene,
  setDraft,
  setSceneChoices,
  startScene,
} from './messageSlice';
import {
  deleteSession,
  startOrSelectSession,
  touchSession,
} from './sessionSlice';
import type {RootState} from './store';

const DRAFT_DEBOUNCE_MS = 250;
const draftTimers = new Map<string, ReturnType<typeof setTimeout>>();
const pendingDraftValues = new Map<string, string>();

export function flushPendingDrafts(): void {
  draftTimers.forEach((timer, sessionId) => {
    clearTimeout(timer);
    const value = pendingDraftValues.get(sessionId) ?? '';
    saveDraft(sessionId, value);
  });
  draftTimers.clear();
  pendingDraftValues.clear();
}

export const persistenceMiddleware = createListenerMiddleware();

const startAppListening = persistenceMiddleware.startListening.withTypes<
  RootState
>();

startAppListening({
  actionCreator: startOrSelectSession,
  effect: async (action, listenerApi) => {
    const session =
      listenerApi.getState().session.sessionsById[action.payload.sessionId];
    if (session) {
      await upsertSession(session);
    }
  },
});

startAppListening({
  actionCreator: touchSession,
  effect: async (action, listenerApi) => {
    const session = listenerApi.getState().session.sessionsById[action.payload];
    if (session) {
      await touchSessionInDb(session.id, session.updatedAt);
    }
  },
});

startAppListening({
  actionCreator: deleteSession,
  effect: async action => {
    const existingTimer = draftTimers.get(action.payload);
    if (existingTimer) {
      clearTimeout(existingTimer);
      draftTimers.delete(action.payload);
    }
    pendingDraftValues.delete(action.payload);
    await deleteSessionFromDb(action.payload);
  },
});

startAppListening({
  actionCreator: startScene,
  effect: async (action, listenerApi) => {
    const {sessionId, sceneId} = action.payload;
    const scenes = listenerApi.getState().message.scenesBySession[sessionId];
    const scene = scenes?.find(s => s.id === sceneId);
    if (scene) {
      await upsertScene(sessionId, scene);
      await saveChoices(sessionId, []);
    }
  },
});

startAppListening({
  actionCreator: setSceneChoices,
  effect: async (action, listenerApi) => {
    const {sessionId, sceneId} = action.payload;
    const state = listenerApi.getState().message;
    const choices = state.choicesBySession[sessionId] ?? [];
    await saveChoices(sessionId, choices);
    const scene = state.scenesBySession[sessionId]?.find(s => s.id === sceneId);
    if (scene) {
      await upsertScene(sessionId, scene);
    }
  },
});

startAppListening({
  actionCreator: completeScene,
  effect: async (action, listenerApi) => {
    const {sessionId, sceneId} = action.payload;
    const scenes = listenerApi.getState().message.scenesBySession[sessionId];
    const scene = scenes?.find(s => s.id === sceneId);
    if (scene) {
      await upsertScene(sessionId, scene);
    }
  },
});

startAppListening({
  actionCreator: setDraft,
  effect: action => {
    const {sessionId, text} = action.payload;
    const existingTimer = draftTimers.get(sessionId);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }
    pendingDraftValues.set(sessionId, text);
    const timer = setTimeout(() => {
      draftTimers.delete(sessionId);
      pendingDraftValues.delete(sessionId);
      saveDraft(sessionId, text);
    }, DRAFT_DEBOUNCE_MS);
    draftTimers.set(sessionId, timer);
  },
});

startAppListening({
  actionCreator: clearDraft,
  effect: async action => {
    const existingTimer = draftTimers.get(action.payload);
    if (existingTimer) {
      clearTimeout(existingTimer);
      draftTimers.delete(action.payload);
    }
    pendingDraftValues.delete(action.payload);
    await saveDraft(action.payload, '');
  },
});

startAppListening({
  actionCreator: clearSessionMessages,
  effect: async action => {
    const existingTimer = draftTimers.get(action.payload);
    if (existingTimer) {
      clearTimeout(existingTimer);
      draftTimers.delete(action.payload);
    }
    pendingDraftValues.delete(action.payload);
    await clearSessionDataInDb(action.payload);
  },
});
