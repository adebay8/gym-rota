/** The website's address: the app syncs through the same /api/progress route, into the same MongoDB document. */
export const SYNC_SERVER_URL = 'https://gym-rota.vercel.app';
/** Keychain entry for the sync key (expo-secure-store keys allow letters, digits, ".", "-" and "_"). */
export const SYNC_KEY_SECURE_KEY = 'rota.sync-key.v1';
export const SYNC_LAST_AT_STORAGE_KEY = 'rota.sync-last.v1';
