# 🌱 AgriRescue

AgriRescue is a mobile marketplace built with **Expo (React Native)** and **Firebase** that connects **farmers** with **buyers**, so surplus produce gets sold instead of wasted.

- **Farmers** add produce listings (with photos), manage orders, and add tracking details.
- **Buyers** browse the marketplace, place orders, track them, and review sellers.
- **AI food-rescue recommendations** use Google Gemini through a small server-side proxy (optional).

---

## 📋 What you need

- [Node.js](https://nodejs.org) **v20.6 or newer** (includes `npm` and `npx`)
- [Git](https://git-scm.com)
- The **Expo Go** app on your phone (App Store / Google Play)
- A free [Firebase](https://console.firebase.google.com) project

> Your phone and computer must be on the **same Wi-Fi network**.

---

## 🚀 Run the app

### 1. Clone the repo

```bash
git clone https://github.com/<your-username>/AgriRescue.git
cd AgriRescue
```

### 2. Install dependencies

```bash
npm install
```

### 3. Add your environment file

Copy the example file to `.env`:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Open `.env` and fill in your Firebase values (Firebase Console → Project settings → Your apps → Web app):

```env
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

### 4. Start the app

```bash
npx expo start
```

A **QR code** will appear in the terminal.

### 5. Open it on your phone

- **Android:** open **Expo Go** → **Scan QR code** → scan the QR in the terminal.
- **iPhone:** open the normal **Camera** app → scan the QR → tap the Expo Go prompt.

The app will load on your phone. 🎉

---

## 🔥 Firebase setup (one time)

1. In the Firebase Console, go to **Authentication → Sign-in method** and enable **Email/Password**.
2. Go to **Firestore Database → Create database**.
3. Open **Firestore Database → Rules**, paste the contents of [`firestore.rules`](firestore.rules), and click **Publish**.

---

## 🤖 Optional: AI recommendations (Gemini)

Get a free key from [Google AI Studio](https://aistudio.google.com/app/apikey), then add to `.env`:

```env
GEMINI_API_KEY=your_server_side_gemini_api_key
EXPO_PUBLIC_GEMINI_PROXY_URL=http://YOUR_COMPUTER_IP:8787/api/food-rescue-recommendations
```

Replace `YOUR_COMPUTER_IP` with your computer's local IP (e.g. `192.168.1.50`). Use the IP, not `localhost`, because your phone can't reach your computer's `localhost`.

Run the proxy in a **second terminal** and keep it running:

```bash
npm run server
```

Restart `npx expo start` after changing `.env`.

> ⚠️ Never commit `.env`, and never put `GEMINI_API_KEY` in an `EXPO_PUBLIC_` variable.

---

## 🧭 Try it out

1. Register an account and pick a role (**Farmer** or **Buyer**).
2. As a farmer, add a product. As a buyer, order it.
3. Use two accounts (two phones, or one phone plus the web version) to test the full order flow.

---

## ❓ Troubleshooting

| Problem | Fix |
|---------|-----|
| QR code won't connect | Make sure phone and computer are on the same Wi-Fi, or run `npx expo start --tunnel`. |
| Firebase errors / login fails | Check every `EXPO_PUBLIC_FIREBASE_*` value in `.env`, then run `npx expo start -c`. |
| `Missing or insufficient permissions` | Publish `firestore.rules` to **your** Firebase project. |
| Sign-up fails | Enable **Email/Password** in Firebase Authentication. |
| AI doesn't work | Make sure `npm run server` is running and the proxy URL uses your computer's IP. |
| `node: bad option: --env-file-if-exists` | Upgrade Node.js to v20.6+. |
| Strange errors | Clear the cache with `npx expo start -c`. |

---

## 📄 License

MIT. See [LICENSE](LICENSE).
