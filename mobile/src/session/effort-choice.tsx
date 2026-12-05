import type React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { EFFORTS } from '../../../src/progress/progress.constants.ts';
import type { Effort } from '../../../src/progress/progress.types.ts';
import { RADIUS } from '../theme/theme.constants.ts';
import { usePalette } from '../theme/theme.hooks.ts';
import { Txt } from '../ui/text.tsx';

const OPTIONS: readonly { readonly value: Effort; readonly label: string; readonly hint: string }[] = [
  { value: EFFORTS.EASY, label: 'Easy', hint: '3+ reps left' },
  { value: EFFORTS.HARD, label: 'Hard', hint: '1–2 left' },
  { value: EFFORTS.ALL_OUT, label: 'All out', hint: 'nothing left' },
];

/** One optional tap after the last set: reps left in the tank (RIR). It tunes next time's target. */
export function EffortChoice({ value, onChoose }: { readonly value: Effort | undefined; readonly onChoose: (effort: Effort) => void }): React.JSX.Element {
  const palette = usePalette();
  return (
    <View style={styles.wrap}>
      <Txt variant="label">How did the last set feel?</Txt>
      <View style={styles.row} accessibilityRole="radiogroup">
        {OPTIONS.map((option) => {
          const isChosen = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: isChosen }}
              accessibilityLabel={`${option.label}, ${option.hint}`}
              onPress={() => onChoose(option.value)}
              style={({ pressed }) => [
                styles.option,
                { borderColor: isChosen ? palette.action : palette.lineControl, backgroundColor: isChosen ? palette.action : 'transparent', opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Txt variant="label" tone={isChosen ? 'onAction' : 'ink'}>
                {option.label}
              </Txt>
              <Txt variant="caption" tone={isChosen ? 'onAction' : 'muted'}>
                {option.hint}
              </Txt>
            </Pressable>
          );
        })}
      </View>
      <Txt variant="caption" tone="faint">
        Optional. It decides how much to add next time.
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  option: { flex: 1, minHeight: 60, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.M, borderWidth: 1, paddingHorizontal: 6, paddingVertical: 6 },
});
