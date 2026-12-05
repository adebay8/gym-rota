import * as LiveActivity from 'expo-live-activity';
import * as Notifications from 'expo-notifications';
import { AppState, Platform } from 'react-native';

import { ProgramHelpers } from '../../../src/program/program.helpers.ts';
import type { Progress, RestTimer } from '../../../src/progress/progress.types.ts';
import { NIGHT } from '../theme/theme.constants.ts';
import { onProgressChange, readProgress } from '../storage/progress.store.ts';
import { LIVE_ACTIVITY_MARK, REST_NOTIFICATION_ID } from './rest.constants.ts';

// The rest timer outside the app. The countdown in the Dynamic Island and on the Lock Screen is a Live Activity:
// iOS draws it from the end time, so it keeps counting while the app is closed. A local notification fires when
// the rest is over, because iOS doesn't let a closed app run its own code at that moment.

let shownEndsAt: number | null = null;
let activityId: string | null = null;
let stopTimer: ReturnType<typeof setTimeout> | undefined;
let hasAskedPermission = false;

const isIos = Platform.OS === 'ios';

function deepLink(progress: Progress, rest: RestTimer): string {
  const session = progress.session;
  if (!session) return 'rota://';
  const exercise = ProgramHelpers.findDay(session.dayId).exercises.find((candidate) => candidate.name === rest.exerciseName);
  return exercise ? `rota://day/${session.dayId}/${exercise.id}` : `rota://day/${session.dayId}`;
}

async function askPermissionOnce(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (hasAskedPermission || !current.canAskAgain) return false;
  hasAskedPermission = true;
  // Asked at the first rest, not at launch: the moment the reason is obvious (NN/g on permission requests).
  const answer = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
  return answer.granted;
}

async function scheduleNotification(rest: RestTimer): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelScheduledNotificationAsync(REST_NOTIFICATION_ID).catch(() => undefined);
  if (rest.endsAt <= Date.now() || !(await askPermissionOnce())) return;
  await Notifications.scheduleNotificationAsync({
    identifier: REST_NOTIFICATION_ID,
    content: { title: 'Rest over', body: `Next set of ${rest.exerciseName}.`, sound: 'default' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(rest.endsAt) },
  }).catch(() => undefined);
}

function stopActivity(title: string): void {
  clearTimeout(stopTimer);
  if (!activityId) return;
  try {
    LiveActivity.stopActivity(activityId, { title });
  } catch {
    // Already ended by iOS or by the person; nothing to do.
  }
  activityId = null;
}

function showActivity(progress: Progress, rest: RestTimer): void {
  if (!isIos) return;
  const state = { title: 'Rest', subtitle: rest.exerciseName, progressBar: { date: rest.endsAt }, dynamicIslandImageName: LIVE_ACTIVITY_MARK };
  try {
    if (activityId) {
      LiveActivity.updateActivity(activityId, state);
    } else {
      activityId =
        LiveActivity.startActivity(state, {
          backgroundColor: NIGHT.layer1,
          titleColor: NIGHT.text,
          subtitleColor: NIGHT.text2,
          progressViewTint: NIGHT.stratum1,
          progressViewLabelColor: NIGHT.text,
          timerType: 'digital',
          deepLinkUrl: deepLink(progress, rest),
        }) ?? null;
    }
  } catch {
    // Live Activities switched off in Settings, or an older iOS: the notification still comes.
    activityId = null;
  }
  clearTimeout(stopTimer);
  stopTimer = setTimeout(() => stopActivity('Rest over'), Math.max(0, rest.endsAt - Date.now()));
}

function reflect(progress: Progress): void {
  const rest = progress.session?.rest ?? null;
  const endsAt = rest?.endsAt ?? null;
  if (endsAt === shownEndsAt) return;
  shownEndsAt = endsAt;
  if (rest && rest.endsAt > Date.now()) {
    showActivity(progress, rest);
    void scheduleNotification(rest).catch(() => undefined);
  } else {
    stopActivity(rest ? 'Rest over' : 'Rest skipped');
    void Notifications.cancelScheduledNotificationAsync(REST_NOTIFICATION_ID).catch(() => undefined);
  }
}

/** Once per launch. In the app, the on-screen timer and a buzz do the job, so the notification stays silent there. */
export function startRestAlerts(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }),
  });
  onProgressChange(() => reflect(readProgress()));
  AppState.addEventListener('change', (state) => {
    if (state !== 'active') return;
    // Back from the background: JS timers were paused, so end a Live Activity whose rest is already over.
    const rest = readProgress().session?.rest;
    if (!rest || rest.endsAt <= Date.now()) stopActivity('Rest over');
  });
  reflect(readProgress());
}
