import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useSyncExternalStore } from 'react';

import { EMPTY_PROGRESS, PROGRESS_STORAGE_KEY } from '../../../src/progress/progress.constants.ts';
import { ProgressHelpers } from '../../../src/progress/progress.helpers.ts';
import type { Progress } from '../../../src/progress/progress.types.ts';

// The log lives in memory while the app runs and is written through to AsyncStorage on every change.
// It's read once at launch (hydrateProgress) before any screen renders, so screens never see a "loading" state.
const listeners = new Set<() => void>();
let current: Progress = EMPTY_PROGRESS;
let writeChain: Promise<void> = Promise.resolve();

function publish(next: Progress): void {
  current = next;
  const json = JSON.stringify(next);
  // Writes go in order, so a slow write can't land after a newer one.
  writeChain = writeChain.then(() => AsyncStorage.setItem(PROGRESS_STORAGE_KEY, json)).catch(() => undefined);
  for (const listener of listeners) listener();
}

export async function hydrateProgress(): Promise<void> {
  const raw = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY).catch(() => null);
  current = ProgressHelpers.parse(raw);
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The whole log, plus a way to change it. Every change is stamped, so sync knows which device changed last. */
export function useProgress(): readonly [Progress, (change: (progress: Progress) => Progress) => void] {
  const progress = useSyncExternalStore(subscribe, () => current, () => current);
  const update = useCallback((change: (progress: Progress) => Progress) => {
    publish({ ...change(current), updatedAt: new Date().toISOString() });
  }, []);
  return [progress, update] as const;
}

/** Replace everything (the merged copy from a sync). Not stamped: it's not a new change on this phone. */
export function replaceProgress(progress: Progress): void {
  publish(progress);
}

export function readProgress(): Progress {
  return current;
}

/** Calls back after every change, outside React (sync and rest alerts listen here). */
export function onProgressChange(listener: () => void): () => void {
  return subscribe(listener);
}
