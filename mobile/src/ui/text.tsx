import type React from 'react';
import { Text } from 'react-native';
import type { TextProps } from 'react-native';

import { TYPE } from '../theme/theme.constants.ts';
import type { TypeStyle } from '../theme/theme.constants.ts';
import { usePalette } from '../theme/theme.hooks.ts';

export type Tone = 'ink' | 'muted' | 'faint' | 'onAction' | 'danger';

interface TxtProps extends TextProps {
  readonly variant?: TypeStyle;
  readonly tone?: Tone;
}

/** Strata text: a type style plus a tone. Numbers use tabular figures so counting digits don't jiggle. */
export function Txt({ variant = 'body', tone = 'ink', style, ...rest }: TxtProps): React.JSX.Element {
  const palette = usePalette();
  const color = { ink: palette.text, muted: palette.text2, faint: palette.text3, onAction: palette.onAction, danger: palette.danger }[tone];
  return <Text {...rest} style={[TYPE[variant], { color, fontVariant: ['tabular-nums'] }, style]} />;
}
