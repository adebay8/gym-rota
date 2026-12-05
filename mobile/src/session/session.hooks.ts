import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';

import { ProgramHelpers } from '../../../src/program/program.helpers.ts';
import type { DayId, Exercise, TrainingDay } from '../../../src/program/program.types.ts';
import { ProgressHelpers } from '../../../src/progress/progress.helpers.ts';
import type { Effort, Progress, SetEntry } from '../../../src/progress/progress.types.ts';
import { SetEntryHelpers } from '../../../src/progress/set-entry.helpers.ts';
import { SessionHelpers } from '../../../src/session/session.helpers.ts';
import { useProgress } from '../storage/progress.store.ts';

export interface DaySession {
  readonly day: TrainingDay;
  readonly progress: Progress;
  readonly ticked: ReadonlySet<string>;
  readonly toggleWarmup: (stepId: string) => void;
  readonly typeSet: (exercise: Exercise, setIndex: number, entry: SetEntry) => void;
  readonly toggleSet: (exercise: Exercise, setIndex: number) => void;
  readonly chooseEffort: (exercise: Exercise, effort: Effort) => void;
  readonly extendRest: (seconds: number) => void;
  readonly dismissRest: () => void;
  readonly finish: () => void;
  readonly isExerciseDone: (exercise: Exercise) => boolean;
  readonly nextUnfinished: (afterExerciseId?: string) => Exercise | undefined;
  readonly setsLeft: number;
}

/** Everything a day's screens need, the same rules as the website's useDaySession. */
export function useDaySession(dayId: DayId): DaySession {
  const day = ProgramHelpers.findDay(dayId);
  const router = useRouter();
  const [progress, update] = useProgress();
  const ticked = ProgressHelpers.ticked(progress, dayId);

  const isExerciseDone = (exercise: Exercise): boolean => SessionHelpers.setKeys(exercise).every((key) => ticked.has(key));

  const nextUnfinished = (afterExerciseId?: string): Exercise | undefined => {
    const start = afterExerciseId ? day.exercises.findIndex((exercise) => exercise.id === afterExerciseId) + 1 : 0;
    const ordered = [...day.exercises.slice(start), ...day.exercises.slice(0, start)];
    return ordered.find((exercise) => exercise.id !== afterExerciseId && !isExerciseDone(exercise));
  };

  const toggleSet = (exercise: Exercise, setIndex: number): void => {
    const key = ProgressHelpers.setKey(exercise.id, setIndex);
    void Haptics.impactAsync(ticked.has(key) ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium);
    update((current) => {
      const address = { dayId, exerciseId: exercise.id, setIndex };
      const now = new Date();
      if (ProgressHelpers.ticked(current, dayId).has(key)) return ProgressHelpers.startRest(ProgressHelpers.unlogSet(current, address, now), null);
      const entry = SetEntryHelpers.merge(ProgressHelpers.entry(current, dayId, key), ProgressHelpers.suggestion(current, address, exercise));
      const logged = ProgressHelpers.logSet(current, address, entry, now);
      // Rest after every set except the exercise's last: then you're walking to the next kit anyway.
      const tickedAfter = ProgressHelpers.ticked(logged, dayId);
      const isLastSet = SessionHelpers.setKeys(exercise).every((other) => tickedAfter.has(other));
      return ProgressHelpers.startRest(logged, isLastSet ? null : { exerciseName: exercise.name, endsAt: now.getTime() + exercise.restSeconds * 1000 });
    });
  };

  return {
    day,
    progress,
    ticked,
    toggleWarmup: (stepId) => {
      void Haptics.selectionAsync();
      update((current) => ProgressHelpers.toggle(current, dayId, ProgressHelpers.warmupKey(stepId), new Date()));
    },
    typeSet: (exercise, setIndex, entry) => update((current) => ProgressHelpers.draftSet(current, { dayId, exerciseId: exercise.id, setIndex }, entry, new Date())),
    toggleSet,
    chooseEffort: (exercise, effort) => {
      void Haptics.selectionAsync();
      update((current) => ProgressHelpers.setEffort(current, dayId, exercise.id, effort, new Date()));
    },
    extendRest: (seconds) =>
      update((current) => {
        const rest = current.session?.rest;
        return rest ? ProgressHelpers.startRest(current, { ...rest, endsAt: rest.endsAt + seconds * 1000 }) : current;
      }),
    dismissRest: () => update((current) => ProgressHelpers.startRest(current, null)),
    finish: () => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      update((current) => ProgressHelpers.finish(current, dayId, new Date()));
      if (router.canDismiss()) router.dismissAll();
      else router.replace('/');
    },
    isExerciseDone,
    nextUnfinished,
    setsLeft: day.exercises.reduce((total, exercise) => total + SessionHelpers.setKeys(exercise).filter((key) => !ticked.has(key)).length, 0),
  };
}
