import { useKeepAwake } from 'expo-keep-awake';
import { Stack, useRouter } from 'expo-router';
import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import type React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ProgramHelpers } from '../../../src/program/program.helpers.ts';
import type { DayId, Exercise } from '../../../src/program/program.types.ts';
import { ProgressHelpers } from '../../../src/progress/progress.helpers.ts';
import { SetEntryHelpers } from '../../../src/progress/set-entry.helpers.ts';
import { ProgressionHelpers } from '../../../src/progression/progression.helpers.ts';
import { EffortChoice } from '../session/effort-choice.tsx';
import { ExerciseHistory } from '../session/exercise-history.tsx';
import { confirmFinish } from '../session/finish-confirm.ts';
import { useRememberScreen } from '../session/last-screen.ts';
import { PicturePair } from '../session/picture-pair.tsx';
import { RestTimer } from '../session/rest-timer.tsx';
import { useDaySession } from '../session/session.hooks.ts';
import { SetRow } from '../session/set-row.tsx';
import { TOUCH_TARGET_PT } from '../theme/theme.constants.ts';
import { usePalette } from '../theme/theme.hooks.ts';
import { Button } from '../ui/button.tsx';
import { Layer } from '../ui/layer.tsx';
import { Screen } from '../ui/screen.tsx';
import { StateMark } from '../ui/state-mark.tsx';
import { Txt } from '../ui/text.tsx';

function loadWords(exercise: Exercise): string {
  if (exercise.load === 'dumbbell') return 'kg per dumbbell';
  if (exercise.load === 'bodyweight') return 'kg added, if any';
  return 'kg on the machine';
}

/** One exercise: what to aim for, the sets to log, how it felt, and where you stand against last time. */
export function ExerciseScreen({ dayId, exercise }: { readonly dayId: DayId; readonly exercise: Exercise }): React.JSX.Element {
  useKeepAwake();
  useRememberScreen(`/day/${dayId}/${exercise.id}`);
  const router = useRouter();
  const palette = usePalette();
  const session = useDaySession(dayId);
  const { day, progress, ticked } = session;
  const [howChoice, setHowChoice] = useState<boolean | null>(null);

  const position = day.exercises.indexOf(exercise) + 1;
  const pastLogs = ProgressHelpers.pastLogs(progress, exercise.id);
  const last = pastLogs[0];
  const target = ProgressionHelpers.target(exercise, last);
  const todaySets = ProgressHelpers.todaySets(progress, dayId, exercise.id);
  const isDone = session.isExerciseDone(exercise);
  const next = session.nextUnfinished(exercise.id);
  const volumeToday = ProgressionHelpers.volumeKg(todaySets);
  const volumeLast = last ? ProgressionHelpers.volumeKg(last.sets) : 0;
  const repsToday = ProgressionHelpers.totalReps(todaySets);
  const bests = ProgressionHelpers.newBests(todaySets, pastLogs);
  const rest = progress.session?.dayId === dayId ? progress.session.rest : undefined;
  const now = new Date();
  // How-to is open the first time you meet an exercise; after that it's one tap away (progressive disclosure).
  const isHowOpen = howChoice ?? pastLogs.length === 0;

  return (
    <Screen
      bottom={
        <>
          {rest && <RestTimer key={rest.endsAt} rest={rest} onExtend={session.extendRest} onDismiss={session.dismissRest} />}
          {next ? (
            <Button
              variant={isDone ? 'primary' : 'secondary'}
              label={isDone ? `Next: ${next.name}` : `Do later · go to ${next.name}`}
              accessibilityHint={isDone ? undefined : 'This exercise stays on the list'}
              onPress={() => router.replace(`/day/${dayId}/${next.id}`)}
            />
          ) : isDone ? (
            <Button variant="primary" label={`Finish day ${day.id}`} onPress={() => confirmFinish(dayId, session.setsLeft, session.finish)} />
          ) : (
            <Button label={`Back to day ${day.id}`} onPress={() => router.back()} />
          )}
        </>
      }
    >
      <Stack.Screen options={{ title: '', headerBackTitle: `Day ${day.id}` }} />

      <View style={styles.section}>
        <Txt variant="caption" tone="faint">
          Exercise {position} of {day.exercises.length} · {day.name}
        </Txt>
        <Txt variant="displayM" accessibilityRole="header">
          {exercise.name}
        </Txt>
        <Txt tone="muted">
          {exercise.sets} sets · up to {exercise.repsMax} reps{exercise.perSide ? ' each side' : ''} · rest {ProgramHelpers.formatRest(exercise.restSeconds)}
        </Txt>
      </View>

      <View style={[styles.target, { borderLeftColor: palette.lineControl }]} accessibilityLabel="Target" accessible>
        <Txt variant="title">{target.headline}</Txt>
        <Txt tone="muted">{target.reason}</Txt>
        {last && (
          <Txt variant="caption" tone="faint">
            Last time, {ProgressHelpers.describeWhen(last.loggedAt, now)}: {SetEntryHelpers.formatSets(last.sets)}
          </Txt>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.heading}>
          <Txt variant="title" accessibilityRole="header">
            Sets
          </Txt>
          <Txt variant="caption" tone="faint">
            {loadWords(exercise)}
          </Txt>
        </View>
        <Layer>
          {Array.from({ length: exercise.sets }, (_, index) => {
            const key = ProgressHelpers.setKey(exercise.id, index);
            return (
              <SetRow
                key={`${progress.session?.startedAt ?? 'none'}-${index}`}
                exerciseName={exercise.name}
                setNumber={index + 1}
                setCount={exercise.sets}
                isPerSide={exercise.perSide === true}
                isTicked={ticked.has(key)}
                isNewBest={bests.includes(index)}
                typed={ProgressHelpers.entry(progress, dayId, key)}
                suggestion={ProgressHelpers.suggestion(progress, { dayId, exerciseId: exercise.id, setIndex: index }, exercise)}
                onType={(entry) => session.typeSet(exercise, index, entry)}
                onToggle={() => session.toggleSet(exercise, index)}
              />
            );
          })}
        </Layer>
        <Txt variant="caption" tone="faint">
          Faint numbers are the suggestion. Tick to log them as they are, or type what you actually did.
        </Txt>
      </View>

      {isDone && (
        <View style={styles.section}>
          <StateMark state="done" />
          {volumeToday > 0 ? (
            <Txt>
              <Txt variant="title">{Math.round(volumeToday).toLocaleString('en-GB')} kg</Txt> volume
              {volumeLast > 0 && <Txt tone="muted">, {ProgressionHelpers.describeChange(volumeToday, volumeLast)}</Txt>}
            </Txt>
          ) : (
            <Txt>
              <Txt variant="title">{repsToday} reps</Txt>
              {last && <Txt tone="muted">, {ProgressionHelpers.describeChange(repsToday, ProgressionHelpers.totalReps(last.sets))}</Txt>}
            </Txt>
          )}
          {bests.length > 0 && <Txt tone="muted">New best set: {SetEntryHelpers.formatSets([todaySets[bests[0] ?? 0] ?? null])}.</Txt>}
          <EffortChoice value={ProgressHelpers.effort(progress, dayId, exercise.id)} onChoose={(effort) => session.chooseEffort(exercise, effort)} />
        </View>
      )}

      <Txt tone="muted">
        <Txt variant="label">Machine taken? </Txt>
        {exercise.swap} Or do it later: it stays on the list.
      </Txt>

      <View style={styles.section}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isHowOpen }}
          onPress={() => setHowChoice(!isHowOpen)}
          style={({ pressed }) => [styles.disclosure, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Txt variant="title" accessibilityRole="header">
            How to do it
          </Txt>
          <View style={styles.inline}>
            <Txt variant="label" tone="muted">
              {isHowOpen ? 'Hide' : 'Show'}
            </Txt>
            <ChevronDown size={20} strokeWidth={1.5} color={palette.text2} style={{ transform: [{ rotate: isHowOpen ? '180deg' : '0deg' }] }} />
          </View>
        </Pressable>
        {isHowOpen && (
          <View style={styles.section}>
            <PicturePair pictures={exercise.pictures} name={exercise.name} />
            <Txt>
              <Txt tone="muted">Kit </Txt>
              {exercise.kit}
            </Txt>
            <Txt>
              <Txt tone="muted">Works </Txt>
              {exercise.works}
            </Txt>
            {exercise.how.map((line, index) => (
              <Txt key={line}>
                {index + 1}. {line}
              </Txt>
            ))}
          </View>
        )}
      </View>

      <ExerciseHistory logs={pastLogs} now={now} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  heading: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 16 },
  target: { gap: 4, borderLeftWidth: 2, paddingLeft: 16 },
  disclosure: { minHeight: TOUCH_TARGET_PT, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
