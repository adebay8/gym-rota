import type React from 'react';
import { StyleSheet, View } from 'react-native';

import { FONTS } from '../theme/theme.constants.ts';
import { Screen } from '../ui/screen.tsx';
import { Txt } from '../ui/text.tsx';

const TRAINING_RULES = [
  { title: 'Heaviest first.', text: 'The big lifts open each day while you are fresh. Smaller, single-joint moves come last.' },
  { title: 'Every set hard.', text: 'Up to 10 reps, as many as you can with good form. Stopping at 6, 7 or 8 is fine if that is where it gets hard.' },
  { title: 'Go up when you hit 10.', text: 'When you get 10 clean reps on every set, use a heavier weight next time. The app works this out from your log.' },
  { title: 'Rest as shown.', text: 'About 2–3 min on big lifts and 1–1½ min on small ones, so the next set can be hard too. The timer starts when you tick a set.' },
  { title: 'Short on time?', text: 'Do 2 sets instead of 3 on the last few exercises. Never skip the warm-up.' },
] as const;

export function RulesScreen(): React.JSX.Element {
  return (
    <Screen>
      <View style={styles.list}>
        {TRAINING_RULES.map((rule) => (
          <Txt key={rule.title} variant="bodyL">
            <Txt variant="bodyL" style={styles.strong}>
              {rule.title}{' '}
            </Txt>
            <Txt variant="bodyL" tone="muted">
              {rule.text}
            </Txt>
          </Txt>
        ))}
      </View>
      <Txt tone="faint">
        The first time, pick a weight you can lift 6–10 times. After that, log your sets and the app suggests the next weight: same weight until every set reaches 10, then the smallest step up: +2 kg per dumbbell, +2.5 kg on cables and the EZ bar, +5 kg on machines and the Smith. Tell it how the last set felt and it adjusts.
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 16 },
  strong: { fontFamily: FONTS.TEXT_STRONG },
});
