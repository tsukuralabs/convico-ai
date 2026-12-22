import axios from 'axios';
import { API_ENDPOINTS, BASE_URL } from './endpoints';

export { BASE_URL };

export const CHAT_STREAM_URL = `${BASE_URL}${API_ENDPOINTS.CHAT_STREAM}`;

export type StreamMode = 'normal' | 'slow' | 'duplicate' | 'drop' | 'error';

export interface Character {
  id: string;
  name: string;
  role: 'narrator' | 'character';
  avatar: string;
}

export interface Story {
  id: string;
  title: string;
  genre: string;
  coverImage: string;
  description: string;
  characters: Character[];
}

export interface Choice {
  id: string;
  label: string;
}

export interface StreamRequestBody {
  sessionId: string;
  storyId?: string;
  turnId?: string;
  choiceId?: string | null;
  userAction?: string;
  mode?: StreamMode;
}

export type StreamEvent =
  | {
    eventId: string;
    sessionId: string;
    turnId: string;
    type: 'speaker';
    speaker: Character;
  }
  | {
    eventId: string;
    sessionId: string;
    turnId: string;
    type: 'chunk';
    speakerId: string;
    text: string;
  }
  | {
    eventId: string;
    sessionId: string;
    turnId: string;
    type: 'choices';
    choices: Choice[];
  }
  | {
    eventId: string;
    sessionId: string;
    turnId: string;
    type: 'done';
  };

export interface SeedMessage {
  id: string;
  speakerId: string;
  speakerName: string;
  speakerAvatar: string;
  text: string;
  createdAt: number;
}

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function checkHealth(): Promise<{ status: string }> {
  const { data } = await apiClient.get<{ status: string }>(API_ENDPOINTS.HEALTH);
  return data;
}

export async function fetchStories(
  mode?: 'error' | 'empty',
): Promise<Story[]> {
  const { data } = await apiClient.get<{ stories: Story[] }>(
    API_ENDPOINTS.STORIES,
    {
      params: mode ? { mode } : undefined,
    },
  );
  console.log('api/stories data:', data);
  return data.stories;
}

export async function fetchSeedMessages(count = 500): Promise<SeedMessage[]> {
  const { data } = await apiClient.get<{ messages: SeedMessage[] }>(
    API_ENDPOINTS.SEED_MESSAGES,
    { params: { count } },
  );
  return data.messages;
}
