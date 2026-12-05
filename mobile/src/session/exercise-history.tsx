import type React from 'react';
import { StyleSheet, View } from 'react-native';

import { ProgressHelpers } from '../../../src/progress/progress.helpers.ts';
import type { LoggedExercise } from '../../../src/progress/progress.types.ts';
import { SetEntryHelpers } from '../../../src/progress/set-entry.helpers.ts';
import { HISTORY_ROWS_SHOWN } from '../../../src/session/session.constants.ts';
import { usePalette } from '../theme/theme.hooks.ts';
import { Txt } from '../ui/text.tsx';

/** The last few sessions of one exercise, newest first, so progress over weeks is visible at the machine. */
export function ExerciseHistory({ logs, now }: { readonly logs: readonly LoggedExercise[]; readonly now: Date }): React.JSX.Element {
  const palette = usePalette();
  return (
    <View style={styles.wrap}>
      <Txt variant="title" accessibilityRole="header">
        History
      </Txt>
      {logs.length === 0 ? (
        <Txt tone="muted">Nothing logged yet. Type the weight and reps for each set, then tick it.</Txt>
      ) : (
        <View>
          {logs.slice(0, HISTORY_ROWS_SHOWN).map((logged, index) => (
            <View key={logged.sessionId} style={[styles.row, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.line }]}>
              <Txt style={styles.sets}>{SetEntryHelpers.formatSets(logged.sets)}</Txt>
              <Txt variant="caption" tone="faint">
                {ProgressHelpers.describeWhen(logged.loggedAt, now)} · day {logged.dayId}
              </Txt>
            </View>
          ))}
        </View>
      )}
      {logs.length > HISTORY_ROWS_SHOWN && (
        <Txt variant="caption" tone="faint">
          Showing the last {HISTORY_ROWS_SHOWN} of {logs.length} sessions.
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, paddingVertical: 10 },
  sets: { flex: 1 },
});
