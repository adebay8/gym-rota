import { Alert } from 'react-native';

import { ProgramHelpers } from '../../../src/program/program.helpers.ts';
import type { DayId } from '../../../src/program/program.types.ts';

/** Finishing with sets left can't be undone from the app, so confirm it (NN/g: confirm only the costly actions). */
export function confirmFinish(dayId: DayId, setsLeft: number, onFinish: () => void): void {
  if (setsLeft === 0) {
    onFinish();
    return;
  }
  Alert.alert(
    `Finish with ${setsLeft} ${setsLeft === 1 ? 'set' : 'sets'} not ticked?`,
    `Day ${dayId} is marked done and day ${ProgramHelpers.dayAfter(dayId)} becomes next. Everything you logged is kept.`,
    [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Finish anyway', style: 'default', onPress: onFinish },
    ],
  );
}
