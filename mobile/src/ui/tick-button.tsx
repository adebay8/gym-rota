import { Check } from 'lucide-react-native';
import type React from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { LARGE_TOUCH_TARGET_PT } from '../theme/theme.constants.ts';
import { usePalette } from '../theme/theme.hooks.ts';

/** The tick: a 52 pt circle, the most-tapped control in the app, so it's the biggest. */
export function TickButton({ isTicked, label, onToggle }: { readonly isTicked: boolean; readonly label: string; readonly onToggle: () => void }): React.JSX.Element {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isTicked }}
      accessibilityLabel={label}
      onPress={onToggle}
      style={({ pressed }) => [
        styles.tick,
        { borderColor: isTicked ? palette.action : palette.lineControl, backgroundColor: isTicked ? palette.action : 'transparent', opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Check size={24} strokeWidth={2.25} color={isTicked ? palette.onAction : palette.text3} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tick: { width: LARGE_TOUCH_TARGET_PT, height: LARGE_TOUCH_TARGET_PT, borderRadius: LARGE_TOUCH_TARGET_PT / 2, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
