export const REST_EXTEND_SECONDS = 30;
export const REST_TICK_MS = 250;
/** Two short buzzes when rest is over, on phones that support it. */
export const REST_OVER_VIBRATION_MS = [200, 100, 200] as const;
/** Sessions listed in an exercise's history panel. */
export const HISTORY_ROWS_SHOWN = 6;

export const LAST_SCREEN_STORAGE_KEY = 'rota.last-screen.v1';
/** Per launch: iOS clears sessionStorage when it restarts the installed app. */
export const LAUNCH_FLAG_KEY = 'rota.launched';
/** Past this, a forgotten session shouldn't hijack the home screen. */
export const LAST_SCREEN_MAX_AGE_MS = 6 * 60 * 60 * 1000;

export const REST_TONE_FREQUENCIES_HZ = [660, 880] as const;
export const REST_TONE_LENGTH_S = 0.18;
export const REST_TONE_GAP_S = 0.08;
/** A rest that ended this long ago, or more, is described as "ended … ago" rather than just "Go". */
export const REST_LONG_OVER_SECONDS = 10;
/** Ten minutes after a rest ends, the timer stops showing. */
export const REST_HIDE_AFTER_SECONDS = 600;
