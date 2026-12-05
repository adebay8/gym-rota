import { Redirect, useLocalSearchParams } from 'expo-router';
import type React from 'react';

import { ProgramHelpers } from '../../../../src/program/program.helpers.ts';
import { ExerciseScreen } from '../../../src/screens/exercise-screen.tsx';

export default function ExerciseRoute(): React.JSX.Element {
  const { dayId, exerciseId } = useLocalSearchParams<{ dayId: string; exerciseId: string }>();
  const id = Number(dayId);
  if (!ProgramHelpers.isDayId(id)) return <Redirect href="/" />;
  const exercise = ProgramHelpers.findDay(id).exercises.find((candidate) => candidate.id === exerciseId);
  if (!exercise) return <Redirect href={`/day/${id}`} />;
  return <ExerciseScreen dayId={id} exercise={exercise} />;
}
