import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { ProgressMerge } from '../../../src/progress/progress.merge.ts';
import { SyncClient } from '../../../src/sync/sync.client.ts';
import { SYNC_DEBOUNCE_MS, SYNC_RETRY_MS, SYNC_STATES } from '../../../src/sync/sync.constants.ts';
import type { SyncState, SyncStatus } from '../../../src/sync/sync.types.ts';
import { onProgressChange, readProgress, replaceProgress } from '../storage/progress.store.ts';
import { SYNC_KEY_SECURE_KEY, SYNC_LAST_AT_STORAGE_KEY, SYNC_SERVER_URL } from './sync.constants.ts';

// Same rules as the website's agent (src/sync/sync.agent.ts): send this phone's log, take the merged copy back.
const OFF_STATUS: SyncStatus = { state: SYNC_STATES.OFF, lastSyncedAt: null };

const listeners = new Set<() => void>();
let status: SyncStatus = OFF_STATUS;
let key: string | null = null;
let isStarted = false;
let isRunning = false;
let isQueued = false;
let debounceTimer: ReturnType<typeof setTimeout> | undefined;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let lastSyncedJson: string | null = null;

function setStatus(next: SyncStatus): void {
  status = next;
  for (const listener of listeners) listener();
}

function fail(state: SyncState): void {
  setStatus({ state, lastSyncedAt: status.lastSyncedAt });
  if (state === SYNC_STATES.OFFLINE || state === SYNC_STATES.ERROR) {
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => void syncNow(), SYNC_RETRY_MS);
  }
}

export async function syncNow(): Promise<void> {
  if (!key) {
    setStatus(OFF_STATUS);
    return;
  }
  if (isRunning) {
    isQueued = true;
    return;
  }
  isRunning = true;
  setStatus({ state: SYNC_STATES.SYNCING, lastSyncedAt: status.lastSyncedAt });
  try {
    const result = await SyncClient.push(key, readProgress(), SYNC_SERVER_URL);
    if (!result.ok) {
      fail(result.state);
      return;
    }
    if (result.progress) {
      // Sets ticked while the request was out are merged in, not lost.
      const merged = ProgressMerge.merge(readProgress(), result.progress);
      lastSyncedJson = JSON.stringify(merged);
      if (!ProgressMerge.isSame(readProgress(), merged)) replaceProgress(merged);
    }
    const lastSyncedAt = new Date().toISOString();
    void AsyncStorage.setItem(SYNC_LAST_AT_STORAGE_KEY, lastSyncedAt);
    setStatus({ state: SYNC_STATES.SYNCED, lastSyncedAt });
  } finally {
    isRunning = false;
    if (isQueued) {
      isQueued = false;
      void syncNow();
    }
  }
}

function scheduleSync(): void {
  if (!key || JSON.stringify(readProgress()) === lastSyncedJson) return;
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => void syncNow(), SYNC_DEBOUNCE_MS);
}

/** Once per launch: sync now, after every change, and whenever the app comes back to the front. */
export async function startSyncAgent(): Promise<void> {
  if (isStarted) return;
  isStarted = true;
  key = await SecureStore.getItemAsync(SYNC_KEY_SECURE_KEY).catch(() => null);
  const lastSyncedAt = await AsyncStorage.getItem(SYNC_LAST_AT_STORAGE_KEY).catch(() => null);
  setStatus(key ? { state: SYNC_STATES.SYNCED, lastSyncedAt } : OFF_STATUS);
  onProgressChange(scheduleSync);
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void syncNow();
  });
  void syncNow();
}

export async function connectSync(newKey: string): Promise<void> {
  key = newKey.trim();
  await SecureStore.setItemAsync(SYNC_KEY_SECURE_KEY, key);
  lastSyncedJson = null;
  await syncNow();
}

export async function disconnectSync(): Promise<void> {
  key = null;
  clearTimeout(retryTimer);
  lastSyncedJson = null;
  await SecureStore.deleteItemAsync(SYNC_KEY_SECURE_KEY);
  await AsyncStorage.removeItem(SYNC_LAST_AT_STORAGE_KEY);
  setStatus(OFF_STATUS);
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => status,
    () => status,
  );
}
