'use client';

import { useEffect } from 'react';

import { LAST_SCREEN_MAX_AGE_MS, LAST_SCREEN_STORAGE_KEY, LAUNCH_FLAG_KEY } from './session.constants.ts';

interface LastScreen {
  readonly path: string;
  readonly at: number;
}

/** Remembers the day or exercise screen you're on, so reopening the app (iOS restarts it at home) can bring you back. */
export function useRememberScreen(path: string): void {
  useEffect(() => {
    const screen: LastScreen = { path, at: Date.now() };
    window.localStorage.setItem(LAST_SCREEN_STORAGE_KEY, JSON.stringify(screen));
  }, [path]);
}

/**
 * The screen to go back to on a fresh launch, if any: only once per launch (so tapping "All days" stays put),
 * only while a session is open, and only if it was recent.
 */
export function takeScreenToResume(hasOpenSession: boolean): string | null {
  if (window.sessionStorage.getItem(LAUNCH_FLAG_KEY)) return null;
  window.sessionStorage.setItem(LAUNCH_FLAG_KEY, '1');
  if (!hasOpenSession) return null;
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(LAST_SCREEN_STORAGE_KEY) ?? 'null');
    if (typeof value !== 'object' || value === null || !('path' in value) || !('at' in value)) return null;
    const { path, at } = value;
    if (typeof path !== 'string' || typeof at !== 'number' || !path.startsWith('/day/')) return null;
    return Date.now() - at < LAST_SCREEN_MAX_AGE_MS ? path : null;
  } catch {
    return null;
  }
}
