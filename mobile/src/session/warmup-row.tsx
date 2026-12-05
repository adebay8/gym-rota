import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import type React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { WarmupStep } from '../../../src/program/program.types.ts';
import { TOUCH_TARGET_PT } from '../theme/theme.constants.ts';
import { usePalette } from '../theme/theme.hooks.ts';
import { TickButton } from '../ui/tick-button.tsx';
import { Txt } from '../ui/text.tsx';
import { PicturePair } from './picture-pair.tsx';

/** A warm-up step: tick it, or tap the name for pictures and how-to (progressive disclosure). */
export function WarmupRow({ step, isTicked, onToggle }: { readonly step: WarmupStep; readonly isTicked: boolean; readonly onToggle: () => void }): React.JSX.Element {
  const palette = usePalette();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <TickButton isTicked={isTicked} label={`${step.name}, done`} onToggle={onToggle} />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isOpen }}
          accessibilityHint="Shows how to do it"
          onPress={() => setIsOpen((open) => !open)}
          style={({ pressed }) => [styles.disclosure, { opacity: pressed ? 0.6 : 1 }]}
        >
          <View style={styles.words}>
            <Txt variant="label" tone={isTicked ? 'muted' : 'ink'}>
              {step.name}
            </Txt>
            <Txt variant="caption" tone="muted">
              {step.dose}
            </Txt>
          </View>
          <ChevronDown size={20} strokeWidth={1.5} color={palette.text2} style={{ transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }} />
        </Pressable>
      </View>
      {isOpen && (
        <View style={styles.detail}>
          <PicturePair pictures={step.pictures} name={step.name} />
          {step.how.map((line, index) => (
            <Txt key={line} tone="muted">
              {index + 1}. {line}
            </Txt>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingVertical: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  disclosure: { flex: 1, minHeight: TOUCH_TARGET_PT, flexDirection: 'row', alignItems: 'center', gap: 8 },
  words: { flex: 1 },
  detail: { gap: 8, paddingTop: 12 },
});
