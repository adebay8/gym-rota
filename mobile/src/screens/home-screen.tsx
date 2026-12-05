import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import type React from 'react';
import { StyleSheet, View } from 'react-native';

import { PROGRAM } from '../../../src/program/program.data.ts';
import { ProgramHelpers } from '../../../src/program/program.helpers.ts';
import { ProgressHelpers } from '../../../src/progress/progress.helpers.ts';
import type { FinishedSession, Progress } from '../../../src/progress/progress.types.ts';
import type { StateKind } from '../../../src/strata/components/components.types.ts';
import { SYNC_STATES } from '../../../src/sync/sync.constants.ts';
import type { SyncState } from '../../../src/sync/sync.types.ts';
import { takeScreenToResume } from '../session/last-screen.ts';
import { useProgress } from '../storage/progress.store.ts';
import { useSyncStatus } from '../sync/sync.agent.ts';
import { Button } from '../ui/button.tsx';
import { Layer } from '../ui/layer.tsx';
import { ListRow } from '../ui/list-row.tsx';
import { Screen } from '../ui/screen.tsx';
import { StateMark } from '../ui/state-mark.tsx';
import { Swatch } from '../ui/swatch.tsx';
import { Txt } from '../ui/text.tsx';

const SYNC_MARKS = {
  off: { state: 'settled', label: 'Off' },
  syncing: { state: 'running', label: 'Syncing' },
  synced: { state: 'done', label: 'Synced' },
  offline: { state: 'settled', label: 'Offline' },
  wrongKey: { state: 'stopped', label: 'Wrong key' },
  notConfigured: { state: 'stopped', label: 'Not set up' },
  error: { state: 'stopped', label: 'Failing' },
} as const satisfies Record<SyncState, { readonly state: StateKind; readonly label: string }>;

function describeLastSession(progress: Progress, session: FinishedSession, now: Date): string {
  const day = ProgramHelpers.findDay(session.dayId);
  const summary = session.sessionId ? ProgressHelpers.sessionSummary(progress, session.sessionId) : null;
  const parts = [`day ${session.dayId}, ${day.name.toLowerCase()}, ${ProgressHelpers.describeWhen(session.finishedAt, now)}`];
  if (summary && summary.sets > 0) {
    parts.push(`${summary.sets} sets${summary.volumeKg > 0 ? `, ${Math.round(summary.volumeKg).toLocaleString('en-GB')} kg lifted` : ''}`);
    if (summary.newBests > 0) parts.push(`${summary.newBests} new ${summary.newBests === 1 ? 'best' : 'bests'}`);
  }
  return `Last session: ${parts.join(' · ')}.`;
}

export function HomeScreen(): React.JSX.Element {
  const router = useRouter();
  const [progress] = useProgress();
  const sync = useSyncStatus();
  const openSession = progress.session && progress.session.ticked.length > 0 ? progress.session : null;
  const focusDay = ProgramHelpers.findDay(openSession?.dayId ?? progress.nextDayId);
  const lastSession = progress.history[0];
  const now = new Date();

  // iOS may close the app between sets; if a workout is open, go straight back to the screen you were on.
  useEffect(() => {
    void takeScreenToResume(openSession !== null).then((path) => {
      if (!path) return;
      const [, , dayId, exerciseId] = path.split('/');
      router.push(`/day/${dayId}`);
      if (exerciseId) router.push(`/day/${dayId}/${exerciseId}`);
    });
  }, []);

  return (
    <Screen
      hasHeader={false}
      bottom={<Button variant="primary" label={openSession ? `Resume day ${focusDay.id} · ${focusDay.name}` : `Start day ${focusDay.id} · ${focusDay.name}`} onPress={() => router.push(`/day/${focusDay.id}`)} />}
    >
      <Txt variant="title">Rota</Txt>

      <View style={styles.section}>
        <View style={styles.inline}>
          <Swatch stratum={focusDay.stratum} />
          <Txt variant="label" tone="muted">
            {openSession ? `Day ${focusDay.id} in progress` : `Next up · day ${focusDay.id} of 4`}
          </Txt>
        </View>
        <Txt variant="displayL" accessibilityRole="header">
          {focusDay.name}
        </Txt>
        <Txt variant="bodyL" tone="muted">
          {focusDay.focus}
        </Txt>
        <Txt variant="caption" tone="faint">
          About {ProgramHelpers.estimateMinutes(focusDay)} min · {focusDay.exercises.length} exercises · warm-up included
        </Txt>
        {lastSession && (
          <Txt variant="caption" tone="faint">
            {describeLastSession(progress, lastSession, now)}
          </Txt>
        )}
      </View>

      <View style={styles.section}>
        <Txt variant="title" accessibilityRole="header">
          The four days
        </Txt>
        <Txt tone="muted">Train them in order, on whichever days suit you. Open any day to see it or do it out of order.</Txt>
        <Layer isFlush>
          {PROGRAM.map((day) => {
            const last = ProgressHelpers.lastFinished(progress, day.id);
            const isFocus = day.id === focusDay.id;
            return (
              <ListRow
                key={day.id}
                leading={<Swatch stratum={day.stratum} />}
                title={`Day ${day.id} · ${day.name}`}
                subtitle={day.focus}
                trailing={
                  isFocus ? (
                    <StateMark state={openSession ? 'running' : 'needs'} label={openSession ? 'In progress' : 'Next'} />
                  ) : (
                    <Txt variant="caption" tone="faint">
                      {last ? ProgressHelpers.describeWhen(last.finishedAt, now) : `${ProgramHelpers.estimateMinutes(day)} min`}
                    </Txt>
                  )
                }
                onPress={() => router.push(`/day/${day.id}`)}
              />
            );
          })}
        </Layer>
      </View>

      <View style={styles.section}>
        <Layer isFlush>
          <ListRow
            title="Sync"
            subtitle={sync.state === SYNC_STATES.OFF ? 'Saved on this phone only' : 'Your log in your database'}
            trailing={<StateMark {...SYNC_MARKS[sync.state]} />}
            onPress={() => router.push('/sync')}
          />
          <ListRow title="How to train" subtitle="The five rules behind the plan" onPress={() => router.push('/rules')} />
        </Layer>
      </View>

      <Txt variant="caption" tone="faint">
        Exercise pictures from free-exercise-db (public domain).
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
