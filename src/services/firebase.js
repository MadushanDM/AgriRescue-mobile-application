import AsyncStorage from '@react-native-async-storage/async-storage';
<<<<<<< HEAD
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
=======
import Constants from 'expo-constants';
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
>>>>>>> teammate/main

/**
 * Public Firebase client configuration read from Expo public environment variables.
 * Never store private service account keys in client code or EXPO_PUBLIC_* variables.
 */
export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
};

export const oauthConfig = {
<<<<<<< HEAD
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '',
  googleAndroidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '',
  googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '',
  facebookAppId: process.env.EXPO_PUBLIC_FACEBOOK_APP_ID || '',
};

function hasValidEnvValue(value) {
  return Boolean(value && !value.startsWith('your_') && !value.startsWith('your-'));
=======
  googleWebClientId: (process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '').trim(),
  googleAndroidClientId: (
    process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || ''
  ).trim(),
  googleIosClientId: (process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '').trim(),
  facebookAppId: (process.env.EXPO_PUBLIC_FACEBOOK_APP_ID || '').trim(),
};

function hasValidEnvValue(value) {
  const v = String(value || '').trim();
  return Boolean(v && !v.startsWith('your_') && !v.startsWith('your-'));
>>>>>>> teammate/main
}

export const isFirebaseConfigured =
  hasValidEnvValue(firebaseConfig.apiKey) &&
  hasValidEnvValue(firebaseConfig.authDomain) &&
  hasValidEnvValue(firebaseConfig.projectId) &&
  hasValidEnvValue(firebaseConfig.appId);

<<<<<<< HEAD
export const isGoogleOAuthConfigured =
  hasValidEnvValue(oauthConfig.googleWebClientId) ||
  hasValidEnvValue(oauthConfig.googleAndroidClientId) ||
  hasValidEnvValue(oauthConfig.googleIosClientId);
=======
/**
 * Local (AsyncStorage) demo accounts are only allowed in development builds.
 * Release builds without a Firebase project refuse to authenticate anybody,
 * so a misconfigured production build can never accept arbitrary logins.
 */
export const isLocalDemoModeAllowed =
  !isFirebaseConfigured && typeof __DEV__ !== 'undefined' && __DEV__ === true;

/**
 * True when running inside the Expo Go client. Google's native OAuth redirect
 * (`<bundle id>:/oauthredirect`) can not work there because the host app id is
 * `host.exp.exponent`, so Google sign-in needs a development build.
 */
export const isExpoGo =
  Constants?.executionEnvironment === 'storeClient' ||
  Constants?.appOwnership === 'expo';

/**
 * Returns the Google OAuth client ID that matches the current platform.
 * Native platforms must use their own client type: a Web client ID can not
 * complete a native custom-scheme redirect.
 */
export function getGoogleClientIdForPlatform() {
  const raw =
    Platform.OS === 'android'
      ? oauthConfig.googleAndroidClientId
      : Platform.OS === 'ios'
        ? oauthConfig.googleIosClientId
        : oauthConfig.googleWebClientId;
  return hasValidEnvValue(raw) ? raw : '';
}

export const isGoogleOAuthConfigured = Boolean(getGoogleClientIdForPlatform());

/** All configured Google client IDs (used to validate token audiences). */
export function getAllGoogleClientIds() {
  return [
    oauthConfig.googleWebClientId,
    oauthConfig.googleAndroidClientId,
    oauthConfig.googleIosClientId,
  ].filter(hasValidEnvValue);
}
>>>>>>> teammate/main

export const isFacebookOAuthConfigured = hasValidEnvValue(
  oauthConfig.facebookAppId
);

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

  try {
<<<<<<< HEAD
    if (typeof firebaseAuth.getReactNativePersistence === 'function') {
=======
    if (
      Platform.OS !== 'web' &&
      typeof firebaseAuth.getReactNativePersistence === 'function'
    ) {
>>>>>>> teammate/main
      auth = firebaseAuth.initializeAuth(app, {
        persistence: firebaseAuth.getReactNativePersistence(AsyncStorage),
      });
    } else {
      auth = firebaseAuth.getAuth(app);
    }
  } catch (_error) {
    // Reuse existing Auth instance across Metro Fast Refresh reloads.
    auth = firebaseAuth.getAuth(app);
  }

  db = getFirestore(app);
}

export { app, auth, db };
export default app;
