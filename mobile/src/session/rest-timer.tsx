import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import type React from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import type { RestTimer as RestTimerState } from '../../../src/progress/progress.types.ts';
import { SessionHelpers } from '../../../src/session/session.helpers.ts';
import { REST_EXTEND_SECONDS, REST_HIDE_AFTER_SECONDS, REST_LONG_OVER_SECONDS, REST_TICK_MS } from '../rest/rest.constants.ts';
import { RADIUS } from '../theme/theme.constants.ts';
import { usePalette } from '../theme/theme.hooks.ts';
import { Button } from '../ui/button.tsx';
import { Txt } from '../ui/text.tsx';

interface RestTimerProps {
  readonly rest: RestTimerState;
  readonly onExtend: (seconds: number) => void;
  readonly onDismiss: () => void;
}

/** The rest countdown, in the bottom bar on every screen of the day (NN/g: keep system status visible). */
export function RestTimer({ rest, onExtend, onDismiss }: RestTimerProps): React.JSX.Element | null {
  const palette = usePalette();
  const [now, setNow] = useState(() => Date.now());
  const secondsLeft = (rest.endsAt - now) / 1000;
  const isOver = secondsLeft <= 0;

  useEffect(() => {
    const tick = (): void => setNow(Date.now());
    const interval = setInterval(tick, REST_TICK_MS);
    const subscription = AppState.addEventListener('change', tick);
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    // Buzz for a rest that ended while you watched, not one that ended before you came back to the app.
    if (isOver && Date.now() - rest.endsAt < REST_TICK_MS * 4) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, [isOver, rest.endsAt]);

  if (-secondsLeft > REST_HIDE_AFTER_SECONDS) return null;

  const caption = !isOver
    ? `Rest · ${rest.exerciseName}`
    : -secondsLeft >= REST_LONG_OVER_SECONDS
      ? `Rest ended ${SessionHelpers.formatClock(-secondsLeft)} ago · ${rest.exerciseName}`
      : `Rest over · next set of ${rest.exerciseName}`;

  return (
    <View
      accessibilityRole="timer"
      accessibilityLiveRegion={isOver ? 'assertive' : 'none'}
      style={[styles.timer, { backgroundColor: palette.layer2, borderColor: palette.panelBorder }]}
    >
      <View style={styles.text}>
        <Txt variant="numeral">{isOver ? 'Go' : SessionHelpers.formatClock(secondsLeft)}</Txt>
        <Txt variant="caption" tone="muted" numberOfLines={1}>
          {caption}
        </Txt>
      </View>
      {!isOver && <Button size="small" label="+30 s" accessibilityHint="Adds 30 seconds to the rest" onPress={() => onExtend(REST_EXTEND_SECONDS)} />}
      <Button size="small" label={isOver ? 'Close' : 'Skip'} onPress={onDismiss} />
    </View>
  );
}

const styles = StyleSheet.create({
  timer: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: RADIUS.M, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 16, paddingVertical: 10 },
  text: { flex: 1, minWidth: 0 },
});
