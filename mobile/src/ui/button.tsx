import type React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { LARGE_TOUCH_TARGET_PT, RADIUS, TOUCH_TARGET_PT } from '../theme/theme.constants.ts';
import { usePalette } from '../theme/theme.hooks.ts';
import { Txt } from './text.tsx';

interface ButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  /** One primary per screen (Strata). */
  readonly variant?: 'primary' | 'secondary' | 'quiet';
  readonly size?: 'large' | 'small';
  readonly isDisabled?: boolean;
  readonly accessibilityHint?: string;
  readonly style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, variant = 'secondary', size = 'large', isDisabled = false, accessibilityHint, style }: ButtonProps): React.JSX.Element {
  const palette = usePalette();
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      accessibilityHint={accessibilityHint}
      disabled={isDisabled}
      onPress={onPress}
      hitSlop={size === 'small' ? 6 : 0}
      style={({ pressed }) => [
        styles.base,
        { minHeight: size === 'large' ? LARGE_TOUCH_TARGET_PT : TOUCH_TARGET_PT, paddingHorizontal: size === 'large' ? 20 : 14 },
        variant === 'quiet' ? styles.quiet : { borderColor: isPrimary ? palette.action : palette.lineControl, backgroundColor: isPrimary ? palette.action : 'transparent' },
        { opacity: isDisabled ? 0.4 : pressed ? 0.7 : 1 },
        style,
      ]}
    >
      <Txt variant="label" tone={isPrimary ? 'onAction' : variant === 'quiet' ? 'muted' : 'ink'} numberOfLines={1}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.PILL, borderWidth: 1 },
  quiet: { borderColor: 'transparent', backgroundColor: 'transparent' },
});
