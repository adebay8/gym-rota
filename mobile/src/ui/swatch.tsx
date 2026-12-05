import type React from 'react';
import { View } from 'react-native';

import type { Stratum } from '../../../src/strata/components/components.types.ts';
import { stratumColor, usePalette } from '../theme/theme.hooks.ts';

/** The day's colour (Strata: colour means which work). Decoration only, so hidden from VoiceOver. */
export function Swatch({ stratum }: { readonly stratum: Exclude<Stratum, 'other'> }): React.JSX.Element {
  const palette = usePalette();
  return <View accessibilityElementsHidden importantForAccessibility="no" style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: stratumColor(palette, stratum) }} />;
}
