import { Redirect, useLocalSearchParams } from 'expo-router';
import type React from 'react';

import { ProgramHelpers } from '../../../../src/program/program.helpers.ts';
import { DayScreen } from '../../../src/screens/day-screen.tsx';

export default function DayRoute(): React.JSX.Element {
  const { dayId } = useLocalSearchParams<{ dayId: string }>();
  const id = Number(dayId);
  if (!ProgramHelpers.isDayId(id)) return <Redirect href="/" />;
  return <DayScreen dayId={id} />;
}
