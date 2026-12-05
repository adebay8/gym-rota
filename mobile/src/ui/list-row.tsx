import { ChevronRight } from 'lucide-react-native';
import type React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { usePalette } from '../theme/theme.hooks.ts';
import { Txt } from './text.tsx';

interface ListRowProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly leading?: React.ReactNode;
  /** Status on the right: a StateMark or a faint word. */
  readonly trailing?: React.ReactNode;
  readonly onPress: () => void;
  readonly accessibilityLabel?: string;
}

/** A tappable row in a layer. The whole row is the target and the chevron says it opens something (NN/g). */
export function ListRow({ title, subtitle, leading, trailing, onPress, accessibilityLabel }: ListRowProps): React.JSX.Element {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: palette.layer2 }]}
    >
      {leading}
      <View style={styles.words}>
        <Txt variant="label" numberOfLines={2}>
          {title}
        </Txt>
        {subtitle !== undefined && (
          <Txt variant="caption" tone="muted" numberOfLines={1}>
            {subtitle}
          </Txt>
        )}
      </View>
      {trailing}
      <ChevronRight size={20} strokeWidth={1.5} color={palette.text2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  words: { flex: 1, minWidth: 0, gap: 2 },
});
