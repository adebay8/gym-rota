import { useEffect, useState } from 'react';
import type React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import type { SetEntry } from '../../../src/progress/progress.types.ts';
import { SetEntryHelpers } from '../../../src/progress/set-entry.helpers.ts';
import { RADIUS, TOUCH_TARGET_PT, TYPE } from '../theme/theme.constants.ts';
import { usePalette } from '../theme/theme.hooks.ts';
import { TickButton } from '../ui/tick-button.tsx';
import { Txt } from '../ui/text.tsx';

interface SetRowProps {
  readonly exerciseName: string;
  readonly setNumber: number;
  readonly setCount: number;
  readonly isPerSide: boolean;
  readonly isTicked: boolean;
  readonly isNewBest: boolean;
  readonly typed: SetEntry | undefined;
  /** Shown faintly in the fields and logged on tick when a field is left empty. */
  readonly suggestion: SetEntry | undefined;
  readonly onType: (entry: SetEntry) => void;
  readonly onToggle: () => void;
}

/**
 * One set: kg, reps, tick. NN/g: recognition over recall, so the suggestion is already in the fields (faint)
 * and one tap logs it; typing is only for when you did something different.
 */
export function SetRow({ exerciseName, setNumber, setCount, isPerSide, isTicked, isNewBest, typed, suggestion, onType, onToggle }: SetRowProps): React.JSX.Element {
  const palette = usePalette();
  const [weightText, setWeightText] = useState(() => SetEntryHelpers.formatWeight(typed?.weightKg ?? null));
  const [repsText, setRepsText] = useState(() => (typed?.reps === null || typed?.reps === undefined ? '' : String(typed.reps)));

  // A tick fills empty fields from the suggestion; show those values once they're stored.
  useEffect(() => {
    if (typed?.weightKg !== undefined && typed.weightKg !== null && SetEntryHelpers.parseWeight(weightText) !== typed.weightKg) setWeightText(SetEntryHelpers.formatWeight(typed.weightKg));
    if (typed?.reps !== undefined && typed.reps !== null && SetEntryHelpers.parseReps(repsText) !== typed.reps) setRepsText(String(typed.reps));
    // Only react to stored changes, not to typing.
  }, [typed?.weightKg, typed?.reps]);

  const field = [styles.field, TYPE.label, { borderColor: palette.lineControl, color: palette.text }];
  const unit = [styles.unit, { color: palette.text2 }];
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Txt variant="label" tone="faint" style={styles.number} accessibilityElementsHidden importantForAccessibility="no">
          {setNumber}
        </Txt>
        <View style={styles.weight}>
          <TextInput
            style={[field, styles.weightField]}
            value={weightText}
            placeholder={SetEntryHelpers.formatWeight(suggestion?.weightKg ?? null)}
            placeholderTextColor={palette.text3}
            keyboardType="decimal-pad"
            selectTextOnFocus
            accessibilityLabel={`${exerciseName}, set ${setNumber} of ${setCount}, weight in kilograms${isPerSide ? ' per dumbbell' : ''}`}
            onChangeText={(text) => {
              setWeightText(text);
              onType({ weightKg: SetEntryHelpers.parseWeight(text), reps: SetEntryHelpers.parseReps(repsText) });
            }}
          />
          <Txt variant="caption" style={unit} pointerEvents="none">
            kg
          </Txt>
        </View>
        <Txt variant="caption" tone="faint" accessibilityElementsHidden importantForAccessibility="no">
          ×
        </Txt>
        <View style={styles.reps}>
          <TextInput
            style={[field, styles.repsField]}
            value={repsText}
            placeholder={suggestion?.reps === null || suggestion?.reps === undefined ? '' : String(suggestion.reps)}
            placeholderTextColor={palette.text3}
            keyboardType="number-pad"
            selectTextOnFocus
            maxLength={3}
            accessibilityLabel={`Set ${setNumber}, reps${isPerSide ? ' each side' : ''}`}
            onChangeText={(text) => {
              setRepsText(text);
              onType({ weightKg: SetEntryHelpers.parseWeight(weightText), reps: SetEntryHelpers.parseReps(text) });
            }}
          />
          <Txt variant="caption" style={unit} pointerEvents="none">
            reps
          </Txt>
        </View>
        <TickButton isTicked={isTicked} label={`Set ${setNumber} done`} onToggle={onToggle} />
      </View>
      {isNewBest && (
        <Txt variant="caption" style={styles.best}>
          New best set
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  number: { width: 16 },
  weight: { flex: 1.2, justifyContent: 'center' },
  reps: { flex: 1, justifyContent: 'center' },
  field: { height: TOUCH_TARGET_PT + 4, borderWidth: 1, borderRadius: RADIUS.S, paddingLeft: 10, textAlign: 'right' },
  weightField: { paddingRight: 34 },
  repsField: { paddingRight: 44 },
  unit: { position: 'absolute', right: 10 },
  best: { paddingLeft: 24 },
});
