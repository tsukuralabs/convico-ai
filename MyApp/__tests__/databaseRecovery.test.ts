const mockExecute = jest.fn();

jest.mock('@op-engineering/op-sqlite', () => ({
  open: jest.fn(() => ({
    execute: mockExecute,
  })),
}));

import {loadPersistedState} from '../src/services/database';

describe('database loadPersistedState recovery', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('recovers interrupted streaming scenes as stopped and ignores bad JSON', async () => {
    mockExecute
      // sessions
      .mockResolvedValueOnce({
        rows: [
          {
            id: 's1',
            story_id: 'neo-tokyo',
            story_title: 'Shadows of Neo-Tokyo',
            cover_image: null,
            characters_json: 'not-valid-json',
            created_at: 100,
            updated_at: 200,
          },
        ],
      })
      // scenes
      .mockResolvedValueOnce({
        rows: [
          {
            id: 't1',
            session_id: 's1',
            scene_number: 1,
            action_label: 'Story Start',
            segments_json: JSON.stringify([
              {
                id: 'seg1',
                speakerId: 'kael',
                speakerName: 'Kael',
                speakerRole: 'character',
                speakerAvatar: 'K',
                text: 'Cut off mid-sentence',
              },
            ]),
            choices_json: '[]',
            is_done: 0,
            status: 'streaming',
          },
        ],
      })
      // choices
      .mockResolvedValueOnce({
        rows: [
          {
            session_id: 's1',
            choices_json: JSON.stringify([{id: 'c1', label: 'Run'}]),
          },
        ],
      })
      // drafts
      .mockResolvedValueOnce({
        rows: [{session_id: 's1', text: 'Half-typed action'}],
      });

    const result = await loadPersistedState();

    expect(result.sessionsById.s1.characters).toEqual([]);
    expect(result.scenesBySession.s1[0].status).toBe('stopped');
    expect(result.scenesBySession.s1[0].isDone).toBe(true);
    expect(result.choicesBySession.s1).toEqual([{id: 'c1', label: 'Run'}]);
    expect(result.draftsBySession.s1).toBe('Half-typed action');
  });
});
