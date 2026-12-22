import messageReducer, {
  addSegment,
  appendChunk,
  clearDraft,
  clearSessionMessages,
  completeScene,
  hydrateMessages,
  MAX_SCENE_CHOICES,
  setDraft,
  setSceneChoices,
  setStreamError,
  setStreaming,
  startScene,
} from '../src/store/messageSlice';

describe('messageSlice', () => {
  it('streams speaker segments and incremental chunks into the active scene', () => {
    let state = messageReducer(
      undefined,
      startScene({
        sessionId: 's1',
        sceneId: 't1',
        actionLabel: 'Story Start',
      }),
    );

    expect(state.isStreamingBySession.s1).toBe(true);
    expect(state.scenesBySession.s1).toHaveLength(1);
    expect(state.scenesBySession.s1[0].sceneNumber).toBe(1);

    state = messageReducer(
      state,
      addSegment({
        sessionId: 's1',
        sceneId: 't1',
        segment: {
          id: 'seg1',
          speakerId: 'kael',
          speakerName: 'Kael',
          speakerRole: 'character',
          speakerAvatar: 'K',
          text: '',
        },
      }),
    );

    expect(state.activeSpeakerIdBySession.s1).toBe('kael');
    expect(state.activeSpeakerNameBySession.s1).toBe('Kael');

    state = messageReducer(
      state,
      appendChunk({
        sessionId: 's1',
        sceneId: 't1',
        segmentId: 'seg1',
        text: 'Sensors',
      }),
    );
    state = messageReducer(
      state,
      appendChunk({
        sessionId: 's1',
        sceneId: 't1',
        segmentId: 'seg1',
        text: ' just spiked.',
      }),
    );

    expect(state.scenesBySession.s1[0].segments[0].text).toBe(
      'Sensors just spiked.',
    );

    state = messageReducer(
      state,
      completeScene({sessionId: 's1', sceneId: 't1', status: 'done'}),
    );

    expect(state.scenesBySession.s1[0].isDone).toBe(true);
    expect(state.scenesBySession.s1[0].status).toBe('done');
    expect(state.isStreamingBySession.s1).toBe(false);
    expect(state.activeSpeakerIdBySession.s1).toBeNull();
  });

  it('retries a failed scene in place without duplicating committed turns', () => {
    let state = messageReducer(
      undefined,
      startScene({
        sessionId: 's1',
        sceneId: 't1',
        actionLabel: 'Story Start',
      }),
    );
    state = messageReducer(
      state,
      completeScene({sessionId: 's1', sceneId: 't1', status: 'done'}),
    );

    state = messageReducer(
      state,
      startScene({
        sessionId: 's1',
        sceneId: 't2',
        actionLabel: 'Take the alley',
      }),
    );
    state = messageReducer(
      state,
      addSegment({
        sessionId: 's1',
        sceneId: 't2',
        segment: {
          id: 'seg2',
          speakerId: 'narrator',
          speakerName: 'Narrator',
          speakerRole: 'narrator',
          speakerAvatar: 'N',
          text: 'Partial text...',
        },
      }),
    );
    state = messageReducer(
      state,
      completeScene({sessionId: 's1', sceneId: 't2', status: 'error'}),
    );

    // Retry t2 with the same sceneId
    state = messageReducer(
      state,
      startScene({
        sessionId: 's1',
        sceneId: 't2',
        actionLabel: 'Take the alley',
      }),
    );

    expect(state.scenesBySession.s1).toHaveLength(2);
    expect(state.scenesBySession.s1[0].status).toBe('done');
    expect(state.scenesBySession.s1[1].id).toBe('t2');
    expect(state.scenesBySession.s1[1].sceneNumber).toBe(2);
    expect(state.scenesBySession.s1[1].segments).toHaveLength(0);
    expect(state.scenesBySession.s1[1].status).toBe('streaming');
  });

  it('caps branching choices per scene at MAX_SCENE_CHOICES (3)', () => {
    let state = messageReducer(
      undefined,
      startScene({
        sessionId: 's1',
        sceneId: 't1',
        actionLabel: 'Story Start',
      }),
    );

    state = messageReducer(
      state,
      setSceneChoices({
        sessionId: 's1',
        sceneId: 't1',
        choices: [
          {id: 'c1', label: 'Choice 1'},
          {id: 'c2', label: 'Choice 2'},
          {id: 'c3', label: 'Choice 3'},
          {id: 'c4', label: 'Choice 4'},
          {id: 'c5', label: 'Choice 5'},
        ],
      }),
    );

    expect(MAX_SCENE_CHOICES).toBe(3);
    expect(state.choicesBySession.s1).toHaveLength(3);
    expect(state.scenesBySession.s1[0].choices).toHaveLength(3);
  });

  it('isolates streaming, error, active speaker, and drafts per session', () => {
    let state = messageReducer(
      undefined,
      startScene({sessionId: 's1', sceneId: 't1', actionLabel: 'Start A'}),
    );
    state = messageReducer(
      state,
      addSegment({
        sessionId: 's1',
        sceneId: 't1',
        segment: {
          id: 'segA',
          speakerId: 'sora',
          speakerName: 'Sora',
          speakerRole: 'character',
          speakerAvatar: 'S',
          text: 'Hello',
        },
      }),
    );
    state = messageReducer(
      state,
      setStreamError({sessionId: 's1', error: 'Connection dropped'}),
    );
    state = messageReducer(state, setDraft({sessionId: 's1', text: 'draft A'}));
    state = messageReducer(state, setDraft({sessionId: 's2', text: 'draft B'}));
    state = messageReducer(
      state,
      setStreaming({sessionId: 's2', isStreaming: false}),
    );

    expect(state.isStreamingBySession.s1).toBe(true);
    expect(state.isStreamingBySession.s2).toBe(false);
    expect(state.activeSpeakerIdBySession.s1).toBe('sora');
    expect(state.activeSpeakerIdBySession.s2).toBeNull();
    expect(state.errorBySession.s1).toBe('Connection dropped');
    expect(state.errorBySession.s2).toBeUndefined();
    expect(state.draftsBySession.s1).toBe('draft A');
    expect(state.draftsBySession.s2).toBe('draft B');

    state = messageReducer(state, setDraft({sessionId: 's1', text: ''}));
    expect(state.draftsBySession.s1).toBeUndefined();

    state = messageReducer(state, clearDraft('s2'));
    expect(state.draftsBySession.s2).toBeUndefined();

    state = messageReducer(state, clearSessionMessages('s1'));
    expect(state.scenesBySession.s1).toBeUndefined();
    expect(state.errorBySession.s1).toBeUndefined();
  });

  it('hydrates persisted scenes, choices, and drafts cleanly', () => {
    const state = messageReducer(
      undefined,
      hydrateMessages({
        scenesBySession: {
          s1: [
            {
              id: 't1',
              sceneNumber: 1,
              actionLabel: 'Story Start',
              segments: [],
              choices: [],
              isDone: true,
              status: 'done',
            },
          ],
        },
        choicesBySession: {s1: [{id: 'c1', label: 'Go left'}]},
        draftsBySession: {s1: 'Wait and listen'},
      }),
    );

    expect(state.scenesBySession.s1).toHaveLength(1);
    expect(state.choicesBySession.s1[0].label).toBe('Go left');
    expect(state.draftsBySession.s1).toBe('Wait and listen');
  });
});
