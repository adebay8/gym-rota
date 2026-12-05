// Strata tokens (vendored from Cortex, see ../src/strata/tokens.css), as React Native values.

export const NIGHT = {
  ground: '#131416',
  layer1: '#1B1C1F',
  layer2: '#24262A',
  line: '#2E3035',
  lineControl: '#6A6E76',
  text: '#EDECE8',
  text2: '#B2B3AE',
  text3: '#8E8F8A',
  action: '#EDECE8',
  onAction: '#131416',
  stratum1: '#BF8532',
  stratum2: '#4B7BC0',
  stratum3: '#57A45B',
  stratum4: '#9358AC',
  stratum5: '#12A7A7',
  danger: '#E5786D',
  settled: '#8E8F8A',
  panelBorder: 'transparent',
} as const;

export type Palette = { readonly [Key in keyof typeof NIGHT]: string };

export const DAY: Palette = {
  ground: '#F2F0EB',
  layer1: '#FAF9F6',
  layer2: '#FFFFFF',
  line: '#E4E0D8',
  lineControl: '#8C877C',
  text: '#1A1917',
  text2: '#4D4A44',
  text3: '#6B675F',
  action: '#1A1917',
  onAction: '#FAF9F6',
  stratum1: '#B97515',
  stratum2: '#1D5CAA',
  stratum3: '#25984D',
  stratum4: '#7D318E',
  stratum5: '#00939A',
  danger: '#B3392E',
  settled: '#6B675F',
  panelBorder: '#E4E0D8',
};

export const FONTS = {
  DISPLAY: 'BricolageGrotesque_600SemiBold',
  TEXT: 'HankenGrotesk_400Regular',
  TEXT_STRONG: 'HankenGrotesk_600SemiBold',
} as const;

/** Strata's type scale. Letter spacing is in points (the CSS uses em). */
export const TYPE = {
  displayL: { fontFamily: FONTS.DISPLAY, fontSize: 40, lineHeight: 44, letterSpacing: -1.2 },
  displayM: { fontFamily: FONTS.DISPLAY, fontSize: 30, lineHeight: 34, letterSpacing: -0.6 },
  title: { fontFamily: FONTS.DISPLAY, fontSize: 22, lineHeight: 28, letterSpacing: -0.33 },
  numeral: { fontFamily: FONTS.DISPLAY, fontSize: 40, lineHeight: 44, letterSpacing: -0.8 },
  bodyL: { fontFamily: FONTS.TEXT, fontSize: 19, lineHeight: 28 },
  body: { fontFamily: FONTS.TEXT, fontSize: 16, lineHeight: 23 },
  label: { fontFamily: FONTS.TEXT_STRONG, fontSize: 15, lineHeight: 20 },
  caption: { fontFamily: FONTS.TEXT, fontSize: 13, lineHeight: 18 },
} as const;

export type TypeStyle = keyof typeof TYPE;

export const RADIUS = { S: 6, M: 12, L: 20, PILL: 999 } as const;

/** NN/g: touch targets at least 1 cm square; Apple's minimum is 44 pt. */
export const TOUCH_TARGET_PT = 44;
/** Bigger targets for the actions used mid-set with tired, sweaty hands. */
export const LARGE_TOUCH_TARGET_PT = 52;
export const SCREEN_PADDING_PT = 20;
