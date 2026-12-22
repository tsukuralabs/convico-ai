import {open, type DB} from '@op-engineering/op-sqlite';
import type {Character, Choice} from './api';
import type {SceneSegment, SceneStatus, StoryScene} from '../store/messageSlice';
import type {StorySession} from '../store/sessionSlice';

const DB_NAME = 'convico_stories.db';

let dbInstance: DB | null = null;

function getDb(): DB {
  if (!dbInstance) {
    dbInstance = open({name: DB_NAME});
  }
  return dbInstance;
}

export async function initDatabase(): Promise<void> {
  const db = getDb();
  await db.execute('PRAGMA foreign_keys = ON;');

  await db.execute(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY NOT NULL,
      story_id TEXT NOT NULL,
      story_title TEXT NOT NULL,
      cover_image TEXT,
      characters_json TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS scenes (
      id TEXT PRIMARY KEY NOT NULL,
      session_id TEXT NOT NULL,
      scene_number INTEGER NOT NULL,
      action_label TEXT NOT NULL,
      segments_json TEXT NOT NULL,
      choices_json TEXT NOT NULL,
      is_done INTEGER NOT NULL,
      status TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS choices (
      session_id TEXT PRIMARY KEY NOT NULL,
      choices_json TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS drafts (
      session_id TEXT PRIMARY KEY NOT NULL,
      text TEXT NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    );
  `);
}

export async function upsertSession(session: StorySession): Promise<void> {
  try {
    const db = getDb();
    await db.execute(
      `INSERT INTO sessions (id, story_id, story_title, cover_image, characters_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         story_title = excluded.story_title,
         cover_image = excluded.cover_image,
         characters_json = excluded.characters_json,
         updated_at = excluded.updated_at;`,
      [
        session.id,
        session.storyId,
        session.storyTitle,
        session.coverImage ?? null,
        JSON.stringify(session.characters),
        session.createdAt,
        session.updatedAt,
      ],
    );
  } catch (err) {
    console.warn('Failed to persist session:', err);
  }
}

export async function touchSessionInDb(
  sessionId: string,
  updatedAt: number,
): Promise<void> {
  try {
    const db = getDb();
    await db.execute('UPDATE sessions SET updated_at = ? WHERE id = ?;', [
      updatedAt,
      sessionId,
    ]);
  } catch (err) {
    console.warn('Failed to update session timestamp:', err);
  }
}

export async function deleteSessionFromDb(sessionId: string): Promise<void> {
  try {
    const db = getDb();
    await db.execute('DELETE FROM sessions WHERE id = ?;', [sessionId]);
  } catch (err) {
    console.warn('Failed to delete session:', err);
  }
}

export async function upsertScene(
  sessionId: string,
  scene: StoryScene,
): Promise<void> {
  try {
    const db = getDb();
    await db.execute(
      `INSERT INTO scenes (id, session_id, scene_number, action_label, segments_json, choices_json, is_done, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         scene_number = excluded.scene_number,
         action_label = excluded.action_label,
         segments_json = excluded.segments_json,
         choices_json = excluded.choices_json,
         is_done = excluded.is_done,
         status = excluded.status;`,
      [
        scene.id,
        sessionId,
        scene.sceneNumber,
        scene.actionLabel,
        JSON.stringify(scene.segments),
        JSON.stringify(scene.choices),
        scene.isDone ? 1 : 0,
        scene.status,
      ],
    );
  } catch (err) {
    console.warn('Failed to persist scene:', err);
  }
}

export async function saveChoices(
  sessionId: string,
  choices: Choice[],
): Promise<void> {
  try {
    const db = getDb();
    await db.execute(
      `INSERT INTO choices (session_id, choices_json)
       VALUES (?, ?)
       ON CONFLICT(session_id) DO UPDATE SET
         choices_json = excluded.choices_json;`,
      [sessionId, JSON.stringify(choices)],
    );
  } catch (err) {
    console.warn('Failed to persist choices:', err);
  }
}

export async function saveDraft(
  sessionId: string,
  text: string,
): Promise<void> {
  try {
    const db = getDb();
    if (!text) {
      await db.execute('DELETE FROM drafts WHERE session_id = ?;', [sessionId]);
      return;
    }
    await db.execute(
      `INSERT INTO drafts (session_id, text, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(session_id) DO UPDATE SET
         text = excluded.text,
         updated_at = excluded.updated_at;`,
      [sessionId, text, Date.now()],
    );
  } catch (err) {
    console.warn('Failed to persist draft:', err);
  }
}

export async function clearSessionDataInDb(sessionId: string): Promise<void> {
  try {
    const db = getDb();
    await db.execute('DELETE FROM scenes WHERE session_id = ?;', [sessionId]);
    await db.execute('DELETE FROM choices WHERE session_id = ?;', [sessionId]);
    await db.execute('DELETE FROM drafts WHERE session_id = ?;', [sessionId]);
  } catch (err) {
    console.warn('Failed to clear session messages:', err);
  }
}

export interface PersistedAppState {
  sessionsById: Record<string, StorySession>;
  scenesBySession: Record<string, StoryScene[]>;
  choicesBySession: Record<string, Choice[]>;
  draftsBySession: Record<string, string>;
}

function safeParseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string') {
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function loadPersistedState(): Promise<PersistedAppState> {
  const empty: PersistedAppState = {
    sessionsById: {},
    scenesBySession: {},
    choicesBySession: {},
    draftsBySession: {},
  };

  try {
    const db = getDb();

    const sessionResult = await db.execute(
      'SELECT id, story_id, story_title, cover_image, characters_json, created_at, updated_at FROM sessions ORDER BY updated_at DESC;',
    );
    const sessionsById: Record<string, StorySession> = {};
    for (let i = 0; i < sessionResult.rows.length; i++) {
      const row = sessionResult.rows[i];
      const id = String(row.id);
      sessionsById[id] = {
        id,
        storyId: String(row.story_id),
        storyTitle: String(row.story_title),
        coverImage: row.cover_image ? String(row.cover_image) : undefined,
        characters: safeParseJson<Character[]>(row.characters_json, []),
        createdAt: Number(row.created_at),
        updatedAt: Number(row.updated_at),
      };
    }

    const sceneResult = await db.execute(
      'SELECT id, session_id, scene_number, action_label, segments_json, choices_json, is_done, status FROM scenes ORDER BY scene_number ASC;',
    );
    const scenesBySession: Record<string, StoryScene[]> = {};
    for (let i = 0; i < sceneResult.rows.length; i++) {
      const row = sceneResult.rows[i];
      const sessionId = String(row.session_id);
      const rawStatus = String(row.status) as SceneStatus;
      // Recover scenes left in 'streaming' state if the app terminated mid-stream.
      const status: SceneStatus =
        rawStatus === 'streaming' ? 'stopped' : rawStatus;
      const scene: StoryScene = {
        id: String(row.id),
        sceneNumber: Number(row.scene_number),
        actionLabel: String(row.action_label),
        segments: safeParseJson<SceneSegment[]>(row.segments_json, []),
        choices: safeParseJson<Choice[]>(row.choices_json, []),
        isDone: row.is_done === 1 || rawStatus === 'streaming',
        status,
      };
      if (!scenesBySession[sessionId]) {
        scenesBySession[sessionId] = [];
      }
      scenesBySession[sessionId].push(scene);
    }

    const choiceResult = await db.execute(
      'SELECT session_id, choices_json FROM choices;',
    );
    const choicesBySession: Record<string, Choice[]> = {};
    for (let i = 0; i < choiceResult.rows.length; i++) {
      const row = choiceResult.rows[i];
      choicesBySession[String(row.session_id)] = safeParseJson<Choice[]>(
        row.choices_json,
        [],
      );
    }

    const draftResult = await db.execute(
      'SELECT session_id, text FROM drafts;',
    );
    const draftsBySession: Record<string, string> = {};
    for (let i = 0; i < draftResult.rows.length; i++) {
      const row = draftResult.rows[i];
      draftsBySession[String(row.session_id)] = String(row.text);
    }

    return {
      sessionsById,
      scenesBySession,
      choicesBySession,
      draftsBySession,
    };
  } catch (err) {
    console.warn('Failed to load persisted SQLite state:', err);
    return empty;
  }
}
