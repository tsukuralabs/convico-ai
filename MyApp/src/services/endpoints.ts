import { Platform } from 'react-native';

// Optional: set your computer's LAN IP (e.g. 'http://192.168.1.10:4000')
// when running on a physical device.
export const PHYSICAL_DEVICE_HOST: string | null = 'http://192.168.1.16:4000';

// Android emulator maps 10.0.2.2 to host localhost.
export const BASE_URL =
  PHYSICAL_DEVICE_HOST ??
  (Platform.OS === 'android'
    ? 'http://10.0.2.2:4000'
    : 'http://localhost:4000');

export const API_ENDPOINTS = {
  HEALTH: '/health',
  STORIES: '/api/stories',
  CHAT_STREAM: '/api/chat/stream',
  SEED_MESSAGES: '/api/debug/seed-messages',
} as const;
