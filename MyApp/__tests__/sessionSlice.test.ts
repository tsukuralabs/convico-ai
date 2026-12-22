import sessionReducer, {
  clearActiveSession,
  deleteSession,
  hydrateSessions,
  loadStories,
  startOrSelectSession,
  touchSession,
} from '../src/store/sessionSlice';

const baseCharacters = [
  {id: 'narrator', name: 'Narrator', role: 'narrator' as const, avatar: '📖'},
  {id: 'kael', name: 'Kael', role: 'character' as const, avatar: 'K'},
];

describe('sessionSlice', () => {
  it('creates and updates sessions while preserving createdAt', () => {
    const nowSpy = jest.spyOn(Date, 'now');
    nowSpy.mockReturnValue(1000);

    let state = sessionReducer(
      undefined,
      startOrSelectSession({
        sessionId: 'session_1',
        storyId: 'neo-tokyo',
        storyTitle: 'Shadows of Neo-Tokyo',
        coverImage: 'https://example.com/cover.jpg',
        characters: baseCharacters,
      }),
    );

    expect(state.activeSessionId).toBe('session_1');
    expect(state.sessionsById.session_1.createdAt).toBe(1000);
    expect(state.sessionsById.session_1.updatedAt).toBe(1000);

    nowSpy.mockReturnValue(5000);
    state = sessionReducer(state, touchSession('session_1'));
    expect(state.sessionsById.session_1.createdAt).toBe(1000);
    expect(state.sessionsById.session_1.updatedAt).toBe(5000);

    state = sessionReducer(state, deleteSession('session_1'));
    expect(state.sessionsById.session_1).toBeUndefined();
    expect(state.activeSessionId).toBeNull();

    nowSpy.mockRestore();
  });

  it('hydrates sessions and clears active session', () => {
    let state = sessionReducer(
      undefined,
      hydrateSessions({
        s1: {
          id: 's1',
          storyId: 'lost-colony',
          storyTitle: 'The Lost Colony',
          characters: baseCharacters,
          createdAt: 100,
          updatedAt: 200,
        },
      }),
    );

    state = sessionReducer(
      state,
      startOrSelectSession({
        sessionId: 's1',
        storyId: 'lost-colony',
        storyTitle: 'The Lost Colony',
        characters: baseCharacters,
      }),
    );
    expect(state.activeSessionId).toBe('s1');

    state = sessionReducer(state, clearActiveSession());
    expect(state.activeSessionId).toBeNull();
  });

  it('tracks loadStories fulfilled and rejected states', () => {
    let state = sessionReducer(undefined, loadStories.pending('req1', undefined));
    expect(state.storiesLoading).toBe(true);
    expect(state.storiesError).toBeNull();

    state = sessionReducer(
      state,
      loadStories.fulfilled(
        [
          {
            id: 'neo-tokyo',
            title: 'Shadows of Neo-Tokyo',
            genre: 'Cyberpunk',
            coverImage: 'https://example.com/1.jpg',
            description: 'Desc',
            characters: baseCharacters,
          },
        ],
        'req1',
        undefined,
      ),
    );
    expect(state.storiesLoading).toBe(false);
    expect(state.stories).toHaveLength(1);

    state = sessionReducer(
      state,
      loadStories.rejected(new Error('Network down'), 'req2', undefined, 'Offline'),
    );
    expect(state.storiesLoading).toBe(false);
    expect(state.storiesError).toBe('Offline');
  });
});
