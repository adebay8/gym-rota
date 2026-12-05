import type React from 'react';
import { Image, StyleSheet, View } from 'react-native';

import type { Pictures } from '../../../src/program/program.types.ts';
import { PICTURES } from '../pictures/pictures.generated.ts';
import { RADIUS } from '../theme/theme.constants.ts';
import { Txt } from '../ui/text.tsx';

/** Start and end positions side by side, so the movement reads at a glance. Bundled, so they show with no signal. */
export function PicturePair({ pictures, name }: { readonly pictures: Pictures; readonly name: string }): React.JSX.Element | null {
  const pair = PICTURES[pictures.folder];
  if (!pair) return null;
  return (
    <View style={styles.figure}>
      <View style={styles.row}>
        {(['Start', 'Finish'] as const).map((word, index) => (
          <View key={word} style={styles.cell}>
            <Image source={pair[index]} accessibilityLabel={`${name}, ${word.toLowerCase()} position`} resizeMode="contain" style={styles.picture} />
            <Txt variant="caption" tone="faint">
              {word}
            </Txt>
          </View>
        ))}
      </View>
      {pictures.note && (
        <Txt variant="caption" tone="faint">
          {pictures.note}
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  figure: { gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  cell: { flex: 1, gap: 4 },
  picture: { width: '100%', aspectRatio: 850 / 567, borderRadius: RADIUS.S, backgroundColor: '#FFFFFF' },
});
