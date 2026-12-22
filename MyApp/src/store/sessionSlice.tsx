import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {Character, fetchStories, Story} from '../services/api';

export interface StorySession {
  id: string;
  storyId: string;
  storyTitle: string;
  coverImage?: string;
  characters: Character[];
  createdAt: number;
  updatedAt: number;
}

export interface SessionState {
  stories: Story[];
  storiesLoading: boolean;
  storiesError: string | null;
  activeSessionId: string | null;
  sessionsById: Record<string, StorySession>;
}

const initialState: SessionState = {
  stories: [],
  storiesLoading: false,
  storiesError: null,
  activeSessionId: null,
  sessionsById: {},
};

export const loadStories = createAsyncThunk<
  Story[],
  'error' | 'empty' | undefined,
  {rejectValue: string}
>('session/loadStories', async (mode, {rejectWithValue}) => {
  try {
    return await fetchStories(mode);
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : 'Failed to load stories',
    );
  }
});

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    startOrSelectSession(
      state,
      action: PayloadAction<{
        sessionId: string;
        storyId: string;
        storyTitle: string;
        coverImage?: string;
        characters: Character[];
      }>,
    ) {
      const {sessionId, storyId, storyTitle, coverImage, characters} =
        action.payload;
      const now = Date.now();
      const existing = state.sessionsById[sessionId];

      state.sessionsById[sessionId] = existing
        ? {
            ...existing,
            storyTitle,
            coverImage,
            characters,
            updatedAt: now,
          }
        : {
            id: sessionId,
            storyId,
            storyTitle,
            coverImage,
            characters,
            createdAt: now,
            updatedAt: now,
          };

      state.activeSessionId = sessionId;
    },
    touchSession(state, action: PayloadAction<string>) {
      const session = state.sessionsById[action.payload];
      if (session) {
        session.updatedAt = Date.now();
      }
    },
    clearActiveSession(state) {
      state.activeSessionId = null;
    },
    deleteSession(state, action: PayloadAction<string>) {
      delete state.sessionsById[action.payload];
      if (state.activeSessionId === action.payload) {
        state.activeSessionId = null;
      }
    },
    hydrateSessions(
      state,
      action: PayloadAction<Record<string, StorySession>>,
    ) {
      state.sessionsById = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loadStories.pending, state => {
        state.storiesLoading = true;
        state.storiesError = null;
      })
      .addCase(loadStories.fulfilled, (state, action) => {
        state.storiesLoading = false;
        state.stories = action.payload;
      })
      .addCase(loadStories.rejected, (state, action) => {
        state.storiesLoading = false;
        state.storiesError = action.payload ?? 'Failed to load stories';
      });
  },
});

export const {
  startOrSelectSession,
  touchSession,
  clearActiveSession,
  deleteSession,
  hydrateSessions,
} = sessionSlice.actions;

export default sessionSlice.reducer;
