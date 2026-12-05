import { Children, Fragment } from 'react';
import type React from 'react';
import { StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { RADIUS } from '../theme/theme.constants.ts';
import { usePalette } from '../theme/theme.hooks.ts';

/** A Strata layer: one raised panel. Rows go inside one layer, split by hairlines, never as separate cards. */
export function Layer({ children, isFlush = false, style }: { readonly children: React.ReactNode; readonly isFlush?: boolean; readonly style?: StyleProp<ViewStyle> }): React.JSX.Element {
  const palette = usePalette();
  const items = Children.toArray(children);
  return (
    <View style={[styles.layer, { backgroundColor: palette.layer1, borderColor: palette.panelBorder }, !isFlush && styles.padded, style]}>
      {isFlush
        ? items.map((child, index) => (
            <Fragment key={index}>
              {index > 0 && <View style={[styles.hairline, { backgroundColor: palette.line }]} />}
              {child}
            </Fragment>
          ))
        : children}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { borderRadius: RADIUS.M, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  padded: { padding: 16, gap: 12 },
  hairline: { height: StyleSheet.hairlineWidth, marginLeft: 16 },
});
