import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

const LAST_SCREEN_STORAGE_KEY = 'rota.last-screen.v1';
/** Past this, a forgotten session shouldn't take over the home screen. */
const LAST_SCREEN_MAX_AGE_MS = 6 * 60 * 60 * 1000;

let hasOfferedResume = false;

/** Remembers the workout screen on show, so a relaunch after iOS closed the app goes back to it. */
export function useRememberScreen(path: string): void {
  useFocusEffect(
    useCallback(() => {
      void AsyncStorage.setItem(LAST_SCREEN_STORAGE_KEY, JSON.stringify({ path, at: Date.now() }));
    }, [path]),
  );
}

export function forgetScreen(): void {
  void AsyncStorage.removeItem(LAST_SCREEN_STORAGE_KEY);
}

/** Once per launch: the screen to go back to, if a workout is open and you were on it recently. */
export async function takeScreenToResume(hasOpenSession: boolean): Promise<string | null> {
  if (hasOfferedResume) return null;
  hasOfferedResume = true;
  if (!hasOpenSession) return null;
  const raw = await AsyncStorage.getItem(LAST_SCREEN_STORAGE_KEY).catch(() => null);
  if (!raw) return null;
  try {
    const saved: unknown = JSON.parse(raw);
    if (typeof saved !== 'object' || saved === null || !('path' in saved) || !('at' in saved)) return null;
    const { path, at } = saved;
    if (typeof path !== 'string' || typeof at !== 'number' || Date.now() - at > LAST_SCREEN_MAX_AGE_MS) return null;
    return path.startsWith('/day/') ? path : null;
  } catch {
    return null;
  }
}
