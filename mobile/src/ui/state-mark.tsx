import type React from 'react';
import { StyleSheet, View } from 'react-native';

import { STATE_WORDS } from '../../../src/strata/components/components.constants.ts';
import type { StateKind } from '../../../src/strata/components/components.types.ts';
import { usePalette } from '../theme/theme.hooks.ts';
import { Txt } from './text.tsx';

/** A shape plus a word for where something stands (Strata). Shape carries the state; only Stopped has colour. */
export function StateMark({ state, label }: { readonly state: StateKind; readonly label?: string }): React.JSX.Element {
  const palette = usePalette();
  const shape = {
    needs: [styles.dot, { backgroundColor: palette.text }],
    running: [styles.dot, { borderWidth: 2, borderColor: palette.text }],
    done: [styles.dash, { backgroundColor: palette.text }],
    stopped: [styles.square, { backgroundColor: palette.danger }],
    settled: [styles.square, { borderWidth: 1, borderStyle: 'dashed' as const, borderColor: palette.settled }],
  }[state];
  return (
    <View style={styles.row}>
      <View style={shape} />
      <Txt variant="caption" tone="muted">
        {label ?? STATE_WORDS[state]}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dash: { width: 12, height: 3, borderRadius: 1 },
  square: { width: 10, height: 10 },
});
