jest.mock('../src/services/database', () => ({
  upsertSession: jest.fn(() => Promise.resolve()),
  touchSessionInDb: jest.fn(() => Promise.resolve()),
  deleteSessionFromDb: jest.fn(() => Promise.resolve()),
  upsertScene: jest.fn(() => Promise.resolve()),
  saveChoices: jest.fn(() => Promise.resolve()),
  saveDraft: jest.fn(() => Promise.resolve()),
  clearSessionDataInDb: jest.fn(() => Promise.resolve()),
}));

import {configureStore} from '@reduxjs/toolkit';
import * as db from '../src/services/database';
import messageReducer, {
  clearDraft,
  completeScene,
  setDraft,
  startScene,
} from '../src/store/messageSlice';
import networkReducer from '../src/store/networkSlice';
import {
  flushPendingDrafts,
  persistenceMiddleware,
} from '../src/store/persistenceMiddleware';
import sessionReducer, {deleteSession} from '../src/store/sessionSlice';

function createTestStore() {
  return configureStore({
    reducer: {
      session: sessionReducer,
      message: messageReducer,
      network: networkReducer,
    },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware().prepend(persistenceMiddleware.middleware),
  });
}

describe('persistenceMiddleware', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    flushPendingDrafts();
    jest.useRealTimers();
  });

  it('debounces draft saves and flushes immediately when requested', () => {
    const store = createTestStore();

    store.dispatch(setDraft({sessionId: 's1', text: 'Hel'}));
    store.dispatch(setDraft({sessionId: 's1', text: 'Hello'}));
    expect(db.saveDraft).not.toHaveBeenCalled();

    flushPendingDrafts();
    expect(db.saveDraft).toHaveBeenCalledTimes(1);
    expect(db.saveDraft).toHaveBeenCalledWith('s1', 'Hello');
  });

  it('cancels pending draft write when clearDraft or deleteSession fires', () => {
    const store = createTestStore();

    store.dispatch(setDraft({sessionId: 's1', text: 'Unsent text'}));
    store.dispatch(clearDraft('s1'));
    jest.advanceTimersByTime(500);

    expect(db.saveDraft).toHaveBeenCalledTimes(1);
    expect(db.saveDraft).toHaveBeenCalledWith('s1', '');

    store.dispatch(setDraft({sessionId: 's2', text: 'Delete me'}));
    store.dispatch(deleteSession('s2'));
    jest.advanceTimersByTime(500);

    expect(db.deleteSessionFromDb).toHaveBeenCalledWith('s2');
    expect(db.saveDraft).not.toHaveBeenCalledWith('s2', 'Delete me');
  });

  it('persists scene lifecycle updates to SQLite', () => {
    const store = createTestStore();

    store.dispatch(
      startScene({sessionId: 's1', sceneId: 't1', actionLabel: 'Story Start'}),
    );
    expect(db.upsertScene).toHaveBeenCalledTimes(1);

    store.dispatch(
      completeScene({sessionId: 's1', sceneId: 't1', status: 'stopped'}),
    );
    expect(db.upsertScene).toHaveBeenCalledTimes(2);
    expect(db.upsertScene).toHaveBeenLastCalledWith(
      's1',
      expect.objectContaining({
        id: 't1',
        isDone: true,
        status: 'stopped',
      }),
    );
  });
});
