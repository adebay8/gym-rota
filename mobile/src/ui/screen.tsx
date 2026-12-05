import { useState } from 'react';
import type React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SCREEN_PADDING_PT } from '../theme/theme.constants.ts';
import { usePalette } from '../theme/theme.hooks.ts';

interface ScreenProps {
  readonly children: React.ReactNode;
  /** Pinned at the bottom, in thumb reach (NN/g: the main action goes where the thumb already is). */
  readonly bottom?: React.ReactNode;
  /** Home has no navigation bar, so it needs the status bar's height itself. */
  readonly hasHeader?: boolean;
}

/** A scrolling page with an optional bottom bar. The keyboard pushes content up instead of covering the field. */
export function Screen({ children, bottom, hasHeader = true }: ScreenProps): React.JSX.Element {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  // The bar grows when the rest timer shows; measure it so the last row can always scroll clear of it.
  const [bottomHeight, setBottomHeight] = useState(0);
  return (
    <View style={[styles.fill, { backgroundColor: palette.ground }]}>
      <ScrollView
        style={styles.fill}
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustKeyboardInsets
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: hasHeader ? 8 : insets.top + 16, paddingBottom: bottom ? bottomHeight + 24 : 32 + insets.bottom }]}
      >
        {children}
      </ScrollView>
      {bottom && (
        <View onLayout={(event) => setBottomHeight(event.nativeEvent.layout.height)} style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, 12), backgroundColor: palette.ground, borderTopColor: palette.line }]}>{bottom}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: SCREEN_PADDING_PT, gap: 28 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 12, paddingHorizontal: SCREEN_PADDING_PT, gap: 10, borderTopWidth: StyleSheet.hairlineWidth },
});
