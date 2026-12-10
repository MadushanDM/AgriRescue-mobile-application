# AgriRescue setup

## 1. Install

```bash
npm install            # use install (not ci): package.json gained 2 dependencies
npx expo install --check   # lets Expo confirm every version matches SDK 58
```

Copy `.env.example` to `.env` and fill it in (steps below). After every `.env` change restart with `npx expo start -c`.

## 2. Firebase (accounts + database)

1. Firebase console > **Authentication > Sign-in method**: enable **Email/Password** and **Google**.
2. Firebase console > **Firestore Database**: create the database.
3. Publish the security rules and indexes in this repo:
   ```bash
   npm install -g firebase-tools
   firebase login
   cp .firebaserc.example .firebaserc      # then put your project id in it
   firebase deploy --only firestore
   ```
4. Project settings > **Your apps > Web app**: copy the config into the `EXPO_PUBLIC_FIREBASE_*` values.

Without Firebase values the app runs in **local demo mode, in development builds only** (data stays on the phone, a sample login is shown). Release builds refuse to sign anyone in until Firebase is configured.

## 3. Google sign-in

Google sign-in does **not** work in Expo Go. It needs a development build, and each platform needs its own client ID.

The app id used everywhere is `com.agrirescue.app` (set in `app.json` as `ios.bundleIdentifier`, `android.package` and as a URL scheme). If you change it, change it in all of these places.

**Android**
1. Firebase console > Project settings > Your apps > **Add app > Android**, package `com.agrirescue.app`, and add your **SHA-1**:
   `keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android`
   (add the SHA-1 of any release/EAS keystore later too).
2. Google Cloud console > APIs & Services > Credentials > open the **Android** OAuth client Firebase created > Advanced settings > turn on **Enable custom URI scheme**.
3. Copy that Android client ID into `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`.

**iOS**
1. Firebase console > **Add app > iOS**, bundle ID `com.agrirescue.app`.
2. Copy the iOS OAuth client ID into `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`.

If you created an OAuth client yourself in Google Cloud (instead of through Firebase), add its client ID under Firebase > Authentication > Sign-in method > Google > **Safelist client IDs from external projects**, otherwise Firebase rejects the token.

**Run it**
```bash
npx expo run:android      # or: npx expo run:ios   (builds and installs the development build)
npx expo start --dev-client -c
```

| Message in the app | Fix |
|---|---|
| "Google Sign-In needs a Google OAuth client ID for this platform" | Set the Android/iOS ID above in `.env`, restart with `-c`. |
| "does not work inside Expo Go" | Use the development build (`npx expo run:android`). |
| Google page shows `redirect_uri_mismatch` / `invalid_request` | Package name or bundle ID in Google/Firebase differs from `app.json`; on Android also check "custom URI scheme" is enabled and the SHA-1 matches. |
| "Firebase rejected the Google sign-in" | Google provider not enabled in Firebase, or client ID not safelisted (see above). |

## 4. AI assistant proxy (optional)

```bash
npm run server
```
The proxy needs `GEMINI_API_KEY` in `.env`, only answers signed-in users (Firebase ID token), and is rate limited. Set `EXPO_PUBLIC_GEMINI_PROXY_URL` to a URL the phone can reach (see `.env.example`); in production use an https URL. If the proxy is unreachable the app silently uses its built-in offline suggestions.
