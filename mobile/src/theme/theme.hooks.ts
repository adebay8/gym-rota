import { useColorScheme } from 'react-native';

import type { Stratum } from '../../../src/strata/components/components.types.ts';
import { DAY, NIGHT } from './theme.constants.ts';
import type { Palette } from './theme.constants.ts';

/** Follows the phone's Light/Dark setting: Strata Day or Night. */
export function usePalette(): Palette {
  return useColorScheme() === 'light' ? DAY : NIGHT;
}

export function stratumColor(palette: Palette, stratum: Exclude<Stratum, 'other'>): string {
  return { 1: palette.stratum1, 2: palette.stratum2, 3: palette.stratum3, 4: palette.stratum4, 5: palette.stratum5 }[stratum];
}
