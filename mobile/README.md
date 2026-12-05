# Rota for iPhone

The native app. It runs the same program, weight suggestions, logging and sync as the website (it imports `../src`), and adds what the website can't do:

- **The rest timer in the Dynamic Island and on the Lock Screen.** A Live Activity counts down from the moment you tick a set, even with the app closed. Tap it to go straight back to that exercise.
- **A "Rest over" notification** when the timer ends and the app isn't open. In the app, you get a buzz instead.
- **The screen stays awake** on workout screens, and the app reopens where you left off.
- **Proper back navigation.** The back button names where it goes ("Day 1", "Days"), and swiping from the left edge works too.

Your log syncs with the website through the same `/api/progress` route and MongoDB document, so the phone app, the site and your laptop all share one log.

## UX notes (NN/g)

- The main action on each screen sits in a bottom bar, where the thumb already is. The rest timer joins it there, so it's visible on every screen of the day.
- Touch targets are at least 44 pt. The set tick is 52 pt because it's tapped most, mid-set.
- Recognition over recall: suggested kg and reps are prefilled (faint), so one tap logs a set as planned.
- Progressive disclosure: the how-to is open the first time you meet an exercise, then one tap away. Each warm-up step expands for pictures.
- A chevron always means "opens a screen". "Next" and "Do later" replace the screen rather than stacking, so Back always returns to the day plan.
- Notification permission is asked at the first rest, when the reason is obvious, not at launch.
- Only costly actions are confirmed: finishing a day with sets left.
- Status is a mark plus a word (Strata), never colour alone. Light and Dark follow the phone.

## Get it on your iPhone for free (no TestFlight, no $99)

A free Apple ID can sign the app for your own phone. The catch: it stops opening after 7 days, so you reinstall it weekly (AltStore can renew it automatically over Wi-Fi). The app doesn't ask for push permission, so a free account can sign it.

- **With a Mac:** `cd mobile && npm install && npx expo run:ios --device --configuration Release` with the iPhone plugged in. Xcode asks you to pick your Apple ID as the team. On the phone: Settings → General → VPN & Device Management → trust your Apple ID, and turn on Developer Mode (Settings → Privacy & Security).
- **Without a Mac:** GitHub builds `Rota.ipa` on every push (Actions → **iOS app** → latest run → Artifacts). Unzip the download, then install the `.ipa` with [Sideloadly](https://sideloadly.io) or [AltStore](https://altstore.io) using your Apple ID, and trust it on the phone as above.

## Get it on your iPhone with TestFlight

You need a Mac? **No.** Expo builds the app in the cloud.

1. **Apple Developer Program** (US$99 a year): <https://developer.apple.com/programs/enroll/>. Live Activities and TestFlight need it. Approval can take a day or two.
2. **Expo account** (free): <https://expo.dev/signup>.
3. On your computer, in this folder:

   ```bash
   cd mobile
   npm install
   npx eas-cli login
   npx eas-cli init          # links the app to your Expo account (adds a project id to app.json)
   npx eas-cli build -p ios --profile production
   ```

   EAS asks for your Apple ID and creates the certificates and provisioning profiles for you. Say yes to each prompt. If `com.adebay8.rota` is taken, change `ios.bundleIdentifier` in `app.json`.

4. When the build finishes (about 15–20 minutes):

   ```bash
   npx eas-cli submit -p ios --latest
   ```

   This uploads it to App Store Connect. Apple processes it in 10–30 minutes.

5. Install **TestFlight** on your iPhone, open it, and install Rota. You're the only tester, so there's no App Store review.

6. Open Rota → **Sync** → paste your sync key (the same `ROTA_SYNC_KEY` as the website). Your log appears.

TestFlight builds last 90 days. Run steps 3–4 again for a fresh one, or after changing the app.

### Faster iteration (optional)

`npx eas-cli build -p ios --profile development` makes a development build. Install it once, then `npx expo start` on your computer and the app loads your latest code over Wi-Fi without rebuilding. Live Activities and notifications work in it. Expo Go does **not** support them.

## Develop

```bash
npm install
npm run typecheck
npx expo start            # needs the development build above, or press w for a web preview
```

- Screens are in `src/screens/`, components in `src/session/` and `src/ui/`, and the Strata tokens in `src/theme/`.
- `src/rest/rest-alerts.ts` drives the Live Activity and the notification from the stored rest timer.
- `src/storage/progress.store.ts` keeps the log in AsyncStorage. `src/sync/sync.agent.ts` syncs it, with the key in the iOS Keychain.
- Adding an exercise to `../src/program`? Run `npm run pictures` to bundle its pictures.
- `npm run prebuild:ios` generates the Xcode project into `ios/` (gitignored) if you want to look at the Live Activity widget code.
