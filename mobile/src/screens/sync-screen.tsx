import { useState } from 'react';
import type React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ProgressHelpers } from '../../../src/progress/progress.helpers.ts';
import type { StateKind } from '../../../src/strata/components/components.types.ts';
import { SYNC_STATES } from '../../../src/sync/sync.constants.ts';
import type { SyncStatus } from '../../../src/sync/sync.types.ts';
import { connectSync, disconnectSync, syncNow, useSyncStatus } from '../sync/sync.agent.ts';
import { SYNC_SERVER_URL } from '../sync/sync.constants.ts';
import { RADIUS, TOUCH_TARGET_PT, TYPE } from '../theme/theme.constants.ts';
import { usePalette } from '../theme/theme.hooks.ts';
import { Button } from '../ui/button.tsx';
import { Screen } from '../ui/screen.tsx';
import { StateMark } from '../ui/state-mark.tsx';
import { Txt } from '../ui/text.tsx';

function describe(status: SyncStatus, now: Date): { readonly mark: StateKind; readonly words: string } {
  const when = status.lastSyncedAt ? `, last synced ${ProgressHelpers.describeWhen(status.lastSyncedAt, now)} at ${new Date(status.lastSyncedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` : '';
  switch (status.state) {
    case SYNC_STATES.SYNCING:
      return { mark: 'running', words: 'Syncing' };
    case SYNC_STATES.SYNCED:
      return { mark: 'done', words: `Synced to your database${when}` };
    case SYNC_STATES.OFFLINE:
      return { mark: 'settled', words: `Offline. Saved on this phone; it syncs when you’re back online${when}` };
    case SYNC_STATES.WRONG_KEY:
      return { mark: 'stopped', words: 'Wrong sync key. Check it matches ROTA_SYNC_KEY in Vercel.' };
    case SYNC_STATES.NOT_CONFIGURED:
      return { mark: 'stopped', words: 'The database isn’t set up: add MONGO_URI and ROTA_SYNC_KEY in Vercel, then redeploy.' };
    default:
      return { mark: 'stopped', words: `Couldn’t reach the database. Trying again in a minute${when}` };
  }
}

/** Connect the app to the same MongoDB log as the website, with the sync key. */
export function SyncScreen(): React.JSX.Element {
  const palette = usePalette();
  const status = useSyncStatus();
  const [key, setKey] = useState('');
  const isOff = status.state === SYNC_STATES.OFF;
  const { mark, words } = describe(status, new Date());

  return (
    <Screen>
      <Txt tone="muted">
        Your log is saved on this phone first, so the app works with no signal. With sync on, it also goes to your MongoDB through {SYNC_SERVER_URL.replace('https://', '')}, the same place the website saves to. The phone, the website and your laptop all
        merge rather than overwrite, so none of them can wipe another’s sets.
      </Txt>

      {isOff ? (
        <View style={styles.section}>
          <Txt variant="label">Sync key</Txt>
          <Txt variant="caption" tone="muted">
            Paste ROTA_SYNC_KEY from Vercel once. It’s kept in the iPhone Keychain.
          </Txt>
          <TextInput
            value={key}
            onChangeText={setKey}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="password"
            returnKeyType="done"
            accessibilityLabel="Sync key"
            onSubmitEditing={() => key.trim() && void connectSync(key)}
            style={[styles.field, TYPE.body, { borderColor: palette.lineControl, color: palette.text }]}
          />
          <Button variant="primary" label="Connect" isDisabled={!key.trim()} onPress={() => void connectSync(key)} />
        </View>
      ) : (
        <View style={styles.section}>
          <View accessibilityLiveRegion="polite">
            <StateMark state={mark} label={words} />
          </View>
          <Button label="Sync now" isDisabled={status.state === SYNC_STATES.SYNCING} onPress={() => void syncNow()} />
          <Button variant="quiet" label="Disconnect this phone" onPress={() => void disconnectSync()} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  field: { height: TOUCH_TARGET_PT + 4, borderWidth: 1, borderRadius: RADIUS.S, paddingHorizontal: 12 },
});
