import { useKeepAwake } from 'expo-keep-awake';
import { Stack, useRouter } from 'expo-router';
import type React from 'react';
import { StyleSheet, View } from 'react-native';

import { WARMUP_MINUTES } from '../../../src/program/program.constants.ts';
import { ProgramHelpers } from '../../../src/program/program.helpers.ts';
import type { DayId } from '../../../src/program/program.types.ts';
import { ProgressHelpers } from '../../../src/progress/progress.helpers.ts';
import { ProgressionHelpers } from '../../../src/progression/progression.helpers.ts';
import { SessionHelpers } from '../../../src/session/session.helpers.ts';
import { confirmFinish } from '../session/finish-confirm.ts';
import { useRememberScreen } from '../session/last-screen.ts';
import { RestTimer } from '../session/rest-timer.tsx';
import { useDaySession } from '../session/session.hooks.ts';
import { WarmupRow } from '../session/warmup-row.tsx';
import { RADIUS } from '../theme/theme.constants.ts';
import { stratumColor, usePalette } from '../theme/theme.hooks.ts';
import { Button } from '../ui/button.tsx';
import { Layer } from '../ui/layer.tsx';
import { ListRow } from '../ui/list-row.tsx';
import { Screen } from '../ui/screen.tsx';
import { StateMark } from '../ui/state-mark.tsx';
import { Swatch } from '../ui/swatch.tsx';
import { Txt } from '../ui/text.tsx';

/** The day as a plan: warm-up checklist, then every exercise with its target. Tap any exercise, in any order. */
export function DayScreen({ dayId }: { readonly dayId: DayId }): React.JSX.Element {
  useKeepAwake();
  useRememberScreen(`/day/${dayId}`);
  const router = useRouter();
  const palette = usePalette();
  const session = useDaySession(dayId);
  const { day, progress, ticked } = session;

  const allKeys = SessionHelpers.allKeys(day);
  const tickedCount = SessionHelpers.countTicked(allKeys, ticked);
  const isOutOfOrder = progress.nextDayId !== dayId && progress.session?.dayId !== dayId;
  const otherOpen = progress.session && progress.session.dayId !== dayId && progress.session.ticked.length > 0 ? progress.session.dayId : null;
  const next = session.nextUnfinished();
  const hasStartedLifting = day.exercises.some((exercise) => SessionHelpers.setKeys(exercise).some((key) => ticked.has(key)));
  const volumeToday = progress.session?.dayId === dayId ? ProgressHelpers.sessionSummary(progress, progress.session.startedAt).volumeKg : 0;
  const rest = progress.session?.dayId === dayId ? progress.session.rest : undefined;

  return (
    <Screen
      bottom={
        <>
          {rest && <RestTimer key={rest.endsAt} rest={rest} onExtend={session.extendRest} onDismiss={session.dismissRest} />}
          {next ? (
            <Button variant="primary" label={hasStartedLifting ? `Continue: ${next.name}` : `Start with ${next.name}`} onPress={() => router.push(`/day/${dayId}/${next.id}`)} />
          ) : (
            <Button variant="primary" label={`Finish day ${day.id}`} onPress={session.finish} />
          )}
          {next && hasStartedLifting && <Button variant="quiet" size="small" label={`Finish day ${day.id} now`} onPress={() => confirmFinish(dayId, session.setsLeft, session.finish)} />}
        </>
      }
    >
      <Stack.Screen options={{ title: `Day ${day.id}`, headerBackTitle: 'Days' }} />

      <View style={styles.section}>
        <View style={styles.inline}>
          <Swatch stratum={day.stratum} />
          <Txt variant="label" tone="muted">
            Day {day.id} of 4
          </Txt>
        </View>
        <Txt variant="displayL" accessibilityRole="header">
          {day.name}
        </Txt>
        <Txt variant="bodyL" tone="muted">
          {day.focus}
        </Txt>
        <Txt variant="caption" tone="faint">
          About {ProgramHelpers.estimateMinutes(day)} min · {day.exercises.length} exercises · {ProgramHelpers.totalSets(day)} hard sets
          {volumeToday > 0 ? ` · ${Math.round(volumeToday).toLocaleString('en-GB')} kg lifted so far` : ''}
        </Txt>
        <View style={styles.progress} accessible accessibilityLabel={`${tickedCount} of ${allKeys.length} ticked`}>
          <View style={[styles.track, { backgroundColor: palette.layer2 }]}>
            <View style={[styles.fill, { width: `${(tickedCount / allKeys.length) * 100}%`, backgroundColor: stratumColor(palette, day.stratum) }]} />
          </View>
          <Txt variant="caption" tone="muted">
            {tickedCount} of {allKeys.length}
          </Txt>
        </View>
        {isOutOfOrder && (
          <Txt variant="caption" tone="muted">
            Day {progress.nextDayId} is next in your rotation. Finishing this day instead moves you on to day {ProgramHelpers.dayAfter(dayId)}.
          </Txt>
        )}
        {otherOpen !== null && (
          <Txt variant="caption" tone="muted">
            Ticking anything here closes day {otherOpen}. What you logged there is kept.
          </Txt>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.heading}>
          <Txt variant="title" accessibilityRole="header">
            Warm-up
          </Txt>
          <Txt variant="caption" tone="faint">
            about {WARMUP_MINUTES} min
          </Txt>
        </View>
        <Layer isFlush>
          {day.warmup.map((step) => (
            <WarmupRow key={step.id} step={step} isTicked={ticked.has(ProgressHelpers.warmupKey(step.id))} onToggle={() => session.toggleWarmup(step.id)} />
          ))}
        </Layer>
        <Txt tone="muted">
          <Txt variant="label">Then ramp up. </Txt>
          {day.rampUp}
        </Txt>
      </View>

      <View style={styles.section}>
        <View style={styles.heading}>
          <Txt variant="title" accessibilityRole="header">
            Workout
          </Txt>
          <Txt variant="caption" tone="faint">
            heaviest first, any order
          </Txt>
        </View>
        <Txt tone="muted">Every set as hard as you can, up to 10 reps. Machine taken? Pick another and come back to it.</Txt>
        <Layer isFlush>
          {day.exercises.map((exercise, index) => {
            const done = SessionHelpers.countTicked(SessionHelpers.setKeys(exercise), ticked);
            const target = ProgressionHelpers.target(exercise, ProgressHelpers.lastLogged(progress, exercise.id));
            return (
              <ListRow
                key={exercise.id}
                leading={
                  <Txt variant="label" tone="faint" style={styles.index}>
                    {index + 1}
                  </Txt>
                }
                title={exercise.name}
                subtitle={target.headline}
                trailing={
                  done === exercise.sets ? (
                    <StateMark state="done" />
                  ) : done > 0 ? (
                    <StateMark state="running" label={`${done} of ${exercise.sets}`} />
                  ) : (
                    <Txt variant="caption" tone="faint">
                      {exercise.sets} sets
                    </Txt>
                  )
                }
                onPress={() => router.push(`/day/${dayId}/${exercise.id}`)}
              />
            );
          })}
        </Layer>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heading: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 16 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  track: { flex: 1, height: 6, borderRadius: RADIUS.PILL, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: RADIUS.PILL },
  index: { width: 20 },
});
