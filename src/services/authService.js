import AsyncStorage from '@react-native-async-storage/async-storage';
<<<<<<< HEAD
import {
  createUserWithEmailAndPassword,
=======
import * as Crypto from 'expo-crypto';
import {
  createUserWithEmailAndPassword,
  deleteUser,
>>>>>>> teammate/main
  FacebookAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
<<<<<<< HEAD
import { auth, db, isFirebaseConfigured } from './firebase';
=======
import {
  auth,
  db,
  getAllGoogleClientIds,
  isFirebaseConfigured,
  isLocalDemoModeAllowed,
} from './firebase';
>>>>>>> teammate/main

const USERS_COLLECTION = 'users';
const LOCAL_USERS_KEY = '@agrirescue_local_users_v1';
const LOCAL_SESSION_KEY = '@agrirescue_local_session_v1';

<<<<<<< HEAD
const FIREBASE_ERROR_MESSAGES = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/user-not-found': 'No account found with this email.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/account-exists-with-different-credential':
    'An account already exists with this email using a different sign-in method.',
=======
/** Credentials of the built-in demo account (development builds only). */
export const SAMPLE_LOGIN = {
  email: 'john.farmer@agrirescue.app',
  password: 'agri1234',
};

const VALID_ROLES = ['Farmer', 'Buyer'];

/** Profile fields a user is allowed to change on their own document. */
const EDITABLE_PROFILE_FIELDS = [
  'fullName',
  'name',
  'location',
  'role',
  'farmName',
];

const FIREBASE_ERROR_MESSAGES = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/weak-password': 'Password is too weak. Use at least 8 characters.',
  'auth/invalid-credential': 'Incorrect email or password.',
  // Same text as invalid-credential so the app never reveals which emails exist.
  'auth/user-not-found': 'Incorrect email or password.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/account-exists-with-different-credential':
    'An account already exists with this email using a different sign-in method.',
  'auth/credential-already-in-use':
    'This sign-in method is already linked to another account.',
  'auth/operation-not-allowed':
    'This sign-in method is not enabled yet. Enable it in the Firebase console (Authentication > Sign-in method).',
  'auth/invalid-api-key':
    'Firebase API key is invalid. Check the EXPO_PUBLIC_FIREBASE_* values in .env.',
>>>>>>> teammate/main
  'auth/too-many-requests':
    'Too many failed attempts. Please wait a moment and try again.',
  'auth/network-request-failed':
    'Network error. Check your internet connection and try again.',
<<<<<<< HEAD
  'permission-denied':
    'Firestore permission denied. Check your Firestore security rules.',
=======
  'permission-denied': 'You do not have permission to perform this action.',
  unavailable: 'The service is temporarily unavailable. Please try again.',
>>>>>>> teammate/main
};

export function formatFirebaseError(error) {
  if (!error) {
    return 'Something went wrong. Please try again.';
  }
  if (error.code && FIREBASE_ERROR_MESSAGES[error.code]) {
    return FIREBASE_ERROR_MESSAGES[error.code];
  }
  return error.message || 'Something went wrong. Please try again.';
}

<<<<<<< HEAD
=======
function assertLocalModeAllowed() {
  if (!isLocalDemoModeAllowed) {
    throw new Error(
      'Sign-in is not configured for this build. Add the Firebase settings to .env and rebuild.'
    );
  }
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

/* ------------------------------------------------------------------ */
/* Local demo storage (development builds without Firebase only)       */
/* ------------------------------------------------------------------ */

function toHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPassword(password, salt) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`
  );
}

async function createPasswordRecord(password) {
  const salt = toHex(await Crypto.getRandomBytesAsync(16));
  return { salt, passwordHash: await hashPassword(password, salt) };
}

async function verifyLocalPassword(record, password) {
  if (record.passwordHash && record.salt) {
    return (await hashPassword(password, record.salt)) === record.passwordHash;
  }
  // Legacy plain-text record from an older version: accept once, then upgrade.
  if (typeof record.password === 'string') {
    return record.password === password;
  }
  return false;
}

/** Removes every secret field before a profile is handed to the UI/session. */
function stripSecrets(profile) {
  if (!profile) return profile;
  const safe = { ...profile };
  delete safe.password;
  delete safe.passwordHash;
  delete safe.salt;
  return safe;
}

>>>>>>> teammate/main
async function readLocalUsers() {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_err) {
    return {};
  }
}

async function writeLocalUsers(usersMap) {
  try {
    await AsyncStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(usersMap));
  } catch (_err) {
    // Ignore storage write errors in restricted environments.
  }
}

async function saveLocalSession(profile) {
  try {
    if (profile) {
<<<<<<< HEAD
      await AsyncStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(profile));
=======
      await AsyncStorage.setItem(
        LOCAL_SESSION_KEY,
        JSON.stringify(stripSecrets(profile))
      );
>>>>>>> teammate/main
    } else {
      await AsyncStorage.removeItem(LOCAL_SESSION_KEY);
    }
  } catch (_err) {
    // Ignore storage write errors in restricted environments.
  }
}

async function readLocalSession() {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_err) {
    return null;
  }
}

<<<<<<< HEAD
=======
/* ------------------------------------------------------------------ */
/* Profiles                                                            */
/* ------------------------------------------------------------------ */

/**
 * "Google verified" is derived from Firebase Auth itself (never from a field a
 * client could write into its own Firestore document).
 */
function isGoogleVerifiedInAuth(uid) {
  const current = auth?.currentUser;
  if (!current || current.uid !== uid) return false;
  return Boolean(
    current.emailVerified &&
      current.providerData?.some((p) => p?.providerId === 'google.com')
  );
}

>>>>>>> teammate/main
/**
 * Reads a user profile from Firestore (`users/{uid}`) or local storage when Firebase is not configured.
 */
export async function getUserProfile(uid) {
  if (!uid) {
    return null;
  }

  if (!isFirebaseConfigured) {
<<<<<<< HEAD
    const usersMap = await readLocalUsers();
    const localUser = Object.values(usersMap).find((u) => u.uid === uid);
    return localUser || null;
=======
    if (!isLocalDemoModeAllowed) return null;
    const usersMap = await readLocalUsers();
    const localUser = Object.values(usersMap).find((u) => u.uid === uid);
    return localUser ? stripSecrets(localUser) : null;
>>>>>>> teammate/main
  }

  const userRef = doc(db, USERS_COLLECTION, uid);
  const snapshot = await getDoc(userRef);
  if (!snapshot.exists()) {
    return null;
  }
  const data = snapshot.data();
  return {
    uid,
    ...data,
    name: data.fullName || data.name || '',
<<<<<<< HEAD
=======
    googleVerified: isGoogleVerifiedInAuth(uid),
>>>>>>> teammate/main
  };
}

/**
<<<<<<< HEAD
 * Registers a Farmer or Buyer in Firebase Auth + Firestore (or local storage if .env is not set).
=======
 * Registers a Farmer or Buyer in Firebase Auth + Firestore (or local storage in dev demo mode).
>>>>>>> teammate/main
 */
export async function registerUser({
  fullName,
  email,
  password,
  role,
  location = '',
}) {
<<<<<<< HEAD
  if (role !== 'Farmer' && role !== 'Buyer') {
=======
  if (!VALID_ROLES.includes(role)) {
>>>>>>> teammate/main
    throw new Error('Role must be either Farmer or Buyer.');
  }

  const trimmedName = (fullName || '').trim();
<<<<<<< HEAD
  const trimmedEmail = (email || '').trim().toLowerCase();

  if (!isFirebaseConfigured) {
    const usersMap = await readLocalUsers();
    const existing = usersMap[trimmedEmail];
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    const uid = `local-${Date.now()}`;
    const localProfile = {
      uid,
      fullName: trimmedName,
      name: trimmedName,
      email: trimmedEmail,
      password,
      role,
      location: location.trim(),
      authProvider: 'email',
=======
  const trimmedEmail = normalizeEmail(email);
  const trimmedLocation = (location || '').trim();

  if (!trimmedName) {
    throw new Error('Please enter your full name.');
  }
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters.');
  }

  if (!isFirebaseConfigured) {
    assertLocalModeAllowed();
    const usersMap = await readLocalUsers();
    if (usersMap[trimmedEmail]) {
      throw new Error('An account with this email already exists.');
    }

    const localProfile = {
      uid: `local-${Date.now()}-${toHex(await Crypto.getRandomBytesAsync(4))}`,
      fullName: trimmedName,
      name: trimmedName,
      email: trimmedEmail,
      role,
      location: trimmedLocation,
      authProvider: 'email',
      ...(await createPasswordRecord(password)),
>>>>>>> teammate/main
    };

    usersMap[trimmedEmail] = localProfile;
    await writeLocalUsers(usersMap);

<<<<<<< HEAD
    const safeProfile = { ...localProfile };
    delete safeProfile.password;
=======
    const safeProfile = stripSecrets(localProfile);
>>>>>>> teammate/main
    await saveLocalSession(safeProfile);
    return safeProfile;
  }

  const credential = await createUserWithEmailAndPassword(
    auth,
    trimmedEmail,
    password
  );

<<<<<<< HEAD
  if (trimmedName) {
    await updateProfile(credential.user, { displayName: trimmedName });
  }

  const profilePayload = {
    uid: credential.user.uid,
    fullName: trimmedName,
    name: trimmedName,
    email: trimmedEmail,
    role,
    location: location.trim(),
    authProvider: 'email',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, USERS_COLLECTION, credential.user.uid), profilePayload);

=======
  try {
    await updateProfile(credential.user, { displayName: trimmedName });

    await setDoc(doc(db, USERS_COLLECTION, credential.user.uid), {
      uid: credential.user.uid,
      fullName: trimmedName,
      name: trimmedName,
      email: trimmedEmail,
      role,
      location: trimmedLocation,
      authProvider: 'email',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    // Do not leave a half-created account (Auth user without a profile) behind.
    try {
      await deleteUser(credential.user);
    } catch (_deleteError) {
      // Ignore: the user can still sign in and pick a role afterwards.
    }
    throw error;
  }

>>>>>>> teammate/main
  return {
    uid: credential.user.uid,
    fullName: trimmedName,
    name: trimmedName,
    email: trimmedEmail,
    role,
<<<<<<< HEAD
    location: location.trim(),
    authProvider: 'email',
=======
    location: trimmedLocation,
    authProvider: 'email',
    googleVerified: false,
>>>>>>> teammate/main
  };
}

/**
 * Signs in an existing user with Email & Password.
 */
export async function loginUser({ email, password }) {
<<<<<<< HEAD
  const trimmedEmail = (email || '').trim().toLowerCase();

  if (!isFirebaseConfigured) {
    const usersMap = await readLocalUsers();
    const existing = usersMap[trimmedEmail];

    if (existing) {
      if (existing.password && existing.password !== password) {
        throw new Error('Incorrect email or password.');
      }
      const safeProfile = { ...existing };
      delete safeProfile.password;
      await saveLocalSession(safeProfile);
      return safeProfile;
    }

    // Allow instant local demo login so Farmer/Buyer roles can be tested before .env setup
    const fallbackName = trimmedEmail.split('@')[0] || 'AgriRescue User';
    const demoProfile = {
      uid: `local-${trimmedEmail}`,
      fullName: fallbackName,
      name: fallbackName,
      email: trimmedEmail,
      role: '',
      location: '',
      authProvider: 'email',
    };
    usersMap[trimmedEmail] = { ...demoProfile, password };
    await writeLocalUsers(usersMap);
    await saveLocalSession(demoProfile);
    return demoProfile;
=======
  const trimmedEmail = normalizeEmail(email);
  if (!trimmedEmail || !password) {
    throw new Error('Please enter your email and password.');
  }

  if (!isFirebaseConfigured) {
    assertLocalModeAllowed();
    const usersMap = await readLocalUsers();
    let existing = usersMap[trimmedEmail];

    // The built-in demo account is created on first use (development builds only).
    if (
      !existing &&
      trimmedEmail === SAMPLE_LOGIN.email &&
      password === SAMPLE_LOGIN.password
    ) {
      existing = {
        uid: 'local-sample-farmer',
        fullName: 'John Farmer',
        name: 'John Farmer',
        email: SAMPLE_LOGIN.email,
        role: 'Farmer',
        location: 'Kandy',
        authProvider: 'email',
        ...(await createPasswordRecord(SAMPLE_LOGIN.password)),
      };
      usersMap[trimmedEmail] = existing;
      await writeLocalUsers(usersMap);
    }

    if (!existing || !(await verifyLocalPassword(existing, password))) {
      throw new Error('Incorrect email or password.');
    }

    // Upgrade legacy plain-text records to a salted hash.
    if (!existing.passwordHash) {
      existing = { ...existing, ...(await createPasswordRecord(password)) };
      delete existing.password;
      usersMap[trimmedEmail] = existing;
      await writeLocalUsers(usersMap);
    }

    const safeProfile = stripSecrets(existing);
    await saveLocalSession(safeProfile);
    return safeProfile;
>>>>>>> teammate/main
  }

  const credential = await signInWithEmailAndPassword(
    auth,
    trimmedEmail,
    password
  );

  const profile = await getUserProfile(credential.user.uid);
  if (profile) {
    return profile;
  }

  return {
    uid: credential.user.uid,
    name: credential.user.displayName || trimmedEmail.split('@')[0] || 'User',
    fullName: credential.user.displayName || '',
    email: credential.user.email || trimmedEmail,
    role: '',
    location: '',
<<<<<<< HEAD
=======
    googleVerified: isGoogleVerifiedInAuth(credential.user.uid),
>>>>>>> teammate/main
  };
}

async function finalizeSocialFirebaseLogin(firebaseUser, providerName) {
  const existingProfile = await getUserProfile(firebaseUser.uid);
  if (existingProfile) {
    return existingProfile;
  }

<<<<<<< HEAD
  const displayName =
    firebaseUser.displayName ||
    (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'AgriRescue User');
  const email = (firebaseUser.email || '').toLowerCase();

  const profilePayload = {
=======
  const email = normalizeEmail(firebaseUser.email);
  const displayName =
    firebaseUser.displayName ||
    (email ? email.split('@')[0] : 'AgriRescue User');

  await setDoc(doc(db, USERS_COLLECTION, firebaseUser.uid), {
>>>>>>> teammate/main
    uid: firebaseUser.uid,
    fullName: displayName,
    name: displayName,
    email,
    role: '',
    location: '',
    authProvider: providerName,
<<<<<<< HEAD
    googleVerified:
      providerName === 'google' ? Boolean(firebaseUser.emailVerified ?? true) : false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, USERS_COLLECTION, firebaseUser.uid), profilePayload);
=======
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
>>>>>>> teammate/main

  return {
    uid: firebaseUser.uid,
    fullName: displayName,
    name: displayName,
    email,
    role: '',
    location: '',
    authProvider: providerName,
<<<<<<< HEAD
    googleVerified: profilePayload.googleVerified,
  };
}

function decodeJwtPayload(idToken) {
  if (!idToken || typeof idToken !== 'string') return null;
  const parts = idToken.split('.');
  if (parts.length < 2) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    if (typeof atob === 'function') {
      return JSON.parse(atob(padded));
    }
    return JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
  } catch (_err) {
    return null;
  }
}

async function fetchVerifiedGoogleProfile(idToken, accessToken) {
  if (accessToken && typeof fetch === 'function') {
    try {
      const response = await fetch(
        'https://www.googleapis.com/oauth2/v3/userinfo',
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (response.ok) {
        const info = await response.json();
        if (info && info.email) {
          return {
            uid: `google-${info.sub || info.email}`,
            fullName: info.name || info.email.split('@')[0],
            email: info.email.toLowerCase(),
            googleVerified: Boolean(info.email_verified ?? true),
=======
    googleVerified: isGoogleVerifiedInAuth(firebaseUser.uid),
  };
}

/**
 * Verifies a Google token with Google's own servers (local demo mode only).
 * An unsigned token is never trusted just because it can be decoded.
 */
async function fetchVerifiedGoogleProfile(idToken, accessToken) {
  if (idToken && typeof fetch === 'function') {
    try {
      const response = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
      );
      if (response.ok) {
        const info = await response.json();
        const allowedAudiences = getAllGoogleClientIds();
        const audienceOk =
          allowedAudiences.length === 0 || allowedAudiences.includes(info.aud);
        const emailVerified =
          info.email_verified === true || info.email_verified === 'true';
        if (info.email && emailVerified && audienceOk) {
          return {
            uid: `google-${info.sub}`,
            fullName: info.name || info.email.split('@')[0],
            email: normalizeEmail(info.email),
            googleVerified: true,
>>>>>>> teammate/main
          };
        }
      }
    } catch (_err) {
<<<<<<< HEAD
      // Fall back to ID token claims if network fetch fails.
    }
  }

  const claims = decodeJwtPayload(idToken);
  if (claims && claims.email) {
    return {
      uid: `google-${claims.sub || claims.email}`,
      fullName: claims.name || claims.email.split('@')[0],
      email: claims.email.toLowerCase(),
      googleVerified: Boolean(claims.email_verified ?? true),
    };
=======
      // Fall through to the access-token check.
    }
  }

  if (accessToken && typeof fetch === 'function') {
    try {
      const response = await fetch(
        'https://www.googleapis.com/oauth2/v3/userinfo',
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (response.ok) {
        const info = await response.json();
        if (info && info.email && info.email_verified === true) {
          return {
            uid: `google-${info.sub}`,
            fullName: info.name || info.email.split('@')[0],
            email: normalizeEmail(info.email),
            googleVerified: true,
          };
        }
      }
    } catch (_err) {
      // handled below
    }
>>>>>>> teammate/main
  }

  throw new Error('Could not verify your Google account. Please try again.');
}

async function loginSocialLocal(providerName, defaultName, defaultEmail) {
  const usersMap = await readLocalUsers();
  const existing = usersMap[defaultEmail];
  if (existing) {
<<<<<<< HEAD
    const safeProfile = { ...existing };
    delete safeProfile.password;
=======
    const safeProfile = stripSecrets(existing);
>>>>>>> teammate/main
    await saveLocalSession(safeProfile);
    return safeProfile;
  }

  const localProfile = {
    uid: `local-${providerName}-${Date.now()}`,
    fullName: defaultName,
    name: defaultName,
    email: defaultEmail,
    role: '',
    location: '',
    authProvider: providerName,
  };
  usersMap[defaultEmail] = localProfile;
  await writeLocalUsers(usersMap);
  await saveLocalSession(localProfile);
  return localProfile;
}

/**
<<<<<<< HEAD
 * Signs in with a verified Google (Gmail) ID token or access token.
 * Uses Firebase Auth + Firestore when configured, or verifies Google profile claims locally.
=======
 * Signs in with a Google (Gmail) ID token and/or access token.
 * Uses Firebase Auth + Firestore when configured, or verifies the token with
 * Google's servers in local development mode.
>>>>>>> teammate/main
 */
export async function loginWithGoogleCredential(idToken, accessToken = '') {
  if (!idToken && !accessToken) {
    throw new Error(
      'Google verification did not return a token. Please try again.'
    );
  }

  if (!isFirebaseConfigured) {
<<<<<<< HEAD
=======
    assertLocalModeAllowed();
>>>>>>> teammate/main
    const verifiedGoogle = await fetchVerifiedGoogleProfile(
      idToken,
      accessToken
    );
    const usersMap = await readLocalUsers();
    const existing = usersMap[verifiedGoogle.email];
    if (existing) {
<<<<<<< HEAD
      const safeProfile = { ...existing, googleVerified: verifiedGoogle.googleVerified };
      delete safeProfile.password;
=======
      const safeProfile = {
        ...stripSecrets(existing),
        googleVerified: verifiedGoogle.googleVerified,
      };
>>>>>>> teammate/main
      await saveLocalSession(safeProfile);
      return safeProfile;
    }

    const newProfile = {
      uid: verifiedGoogle.uid,
      fullName: verifiedGoogle.fullName,
      name: verifiedGoogle.fullName,
      email: verifiedGoogle.email,
      role: '',
      location: '',
      authProvider: 'google',
      googleVerified: verifiedGoogle.googleVerified,
    };
    usersMap[verifiedGoogle.email] = newProfile;
    await writeLocalUsers(usersMap);
    await saveLocalSession(newProfile);
    return newProfile;
  }

<<<<<<< HEAD
  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);
  return finalizeSocialFirebaseLogin(result.user, 'google');
}

/**
 * Signs in with a Facebook access token via Firebase Auth, or local Facebook preview if .env is unset.
 */
export async function loginWithFacebookCredential(accessToken) {
  if (!isFirebaseConfigured) {
=======
  try {
    const credential = GoogleAuthProvider.credential(
      idToken || null,
      accessToken || null
    );
    const result = await signInWithCredential(auth, credential);
    return await finalizeSocialFirebaseLogin(result.user, 'google');
  } catch (error) {
    if (
      error?.code === 'auth/invalid-credential' ||
      error?.code === 'auth/invalid-id-token'
    ) {
      throw new Error(
        'Firebase rejected the Google sign-in. In the Firebase console enable Authentication > Google, and make sure your Android/iOS OAuth client ID is allowed for the Google provider.'
      );
    }
    throw error;
  }
}

/**
 * Signs in with a Facebook access token via Firebase Auth, or a local Facebook preview in dev demo mode.
 */
export async function loginWithFacebookCredential(accessToken) {
  if (!isFirebaseConfigured) {
    assertLocalModeAllowed();
>>>>>>> teammate/main
    return loginSocialLocal(
      'facebook',
      'Facebook User',
      'farmer.fb@agrirescue.app'
    );
  }
<<<<<<< HEAD
=======
  if (!accessToken) {
    throw new Error('Facebook verification did not return a token.');
  }
>>>>>>> teammate/main
  const credential = FacebookAuthProvider.credential(accessToken);
  const result = await signInWithCredential(auth, credential);
  return finalizeSocialFirebaseLogin(result.user, 'facebook');
}

/**
<<<<<<< HEAD
 * Sends a Firebase password reset email (or returns local confirmation when .env is not set).
 */
export async function resetPassword(email) {
  const trimmedEmail = (email || '').trim().toLowerCase();
=======
 * Sends a Firebase password reset email (or returns local confirmation in dev demo mode).
 */
export async function resetPassword(email) {
  const trimmedEmail = normalizeEmail(email);
>>>>>>> teammate/main
  if (!trimmedEmail) {
    throw new Error('Please enter your email address first.');
  }

  if (!isFirebaseConfigured) {
<<<<<<< HEAD
    return `Local preview mode: Password reset link simulated for ${trimmedEmail}. Connect Firebase in .env to send real emails.`;
  }

  await sendPasswordResetEmail(auth, trimmedEmail);
  return `Password reset email sent to ${trimmedEmail}. Please check your inbox.`;
=======
    assertLocalModeAllowed();
    return `Local preview mode: Password reset link simulated for ${trimmedEmail}. Connect Firebase in .env to send real emails.`;
  }

  try {
    await sendPasswordResetEmail(auth, trimmedEmail);
  } catch (error) {
    // Do not reveal whether an address is registered.
    if (error?.code !== 'auth/user-not-found') {
      throw error;
    }
  }
  return `If an account exists for ${trimmedEmail}, a password reset email has been sent.`;
>>>>>>> teammate/main
}

/**
 * Signs out the current user from Firebase Auth and clears local session storage.
 */
export async function logoutUser() {
  await saveLocalSession(null);
  if (!isFirebaseConfigured) {
    return;
  }
  await signOut(auth);
}

/**
<<<<<<< HEAD
 * Updates fields on a user profile in Firestore (`users/{uid}`) or local storage.
=======
 * Updates the editable fields of a user profile in Firestore (`users/{uid}`) or local storage.
 * Any other field (email, uid, verification flags...) is ignored on purpose.
>>>>>>> teammate/main
 */
export async function updateUserProfile(uid, updates = {}) {
  if (!uid) {
    throw new Error('User ID is required to update profile.');
  }

<<<<<<< HEAD
  const normalizedUpdates = { ...updates };
=======
  const normalizedUpdates = {};
  EDITABLE_PROFILE_FIELDS.forEach((field) => {
    if (updates[field] !== undefined) {
      normalizedUpdates[field] =
        typeof updates[field] === 'string'
          ? updates[field].trim()
          : updates[field];
    }
  });

  if (normalizedUpdates.role !== undefined && !VALID_ROLES.includes(normalizedUpdates.role)) {
    throw new Error('Role must be either Farmer or Buyer.');
  }
>>>>>>> teammate/main
  if (normalizedUpdates.name && !normalizedUpdates.fullName) {
    normalizedUpdates.fullName = normalizedUpdates.name;
  }
  if (normalizedUpdates.fullName && !normalizedUpdates.name) {
    normalizedUpdates.name = normalizedUpdates.fullName;
  }
<<<<<<< HEAD

  if (!isFirebaseConfigured) {
=======
  if (normalizedUpdates.fullName !== undefined && !normalizedUpdates.fullName) {
    throw new Error('Name cannot be empty.');
  }

  if (!isFirebaseConfigured) {
    assertLocalModeAllowed();
>>>>>>> teammate/main
    const usersMap = await readLocalUsers();
    const targetEmail = Object.keys(usersMap).find(
      (key) => usersMap[key].uid === uid
    );
    if (targetEmail) {
<<<<<<< HEAD
      const updated = {
        ...usersMap[targetEmail],
        ...normalizedUpdates,
      };
      usersMap[targetEmail] = updated;
      await writeLocalUsers(usersMap);
      const safeProfile = { ...updated };
      delete safeProfile.password;
=======
      const updated = { ...usersMap[targetEmail], ...normalizedUpdates };
      usersMap[targetEmail] = updated;
      await writeLocalUsers(usersMap);
      const safeProfile = stripSecrets(updated);
>>>>>>> teammate/main
      await saveLocalSession(safeProfile);
      return safeProfile;
    }

    const session = await readLocalSession();
    if (session && session.uid === uid) {
      const updated = { ...session, ...normalizedUpdates };
      await saveLocalSession(updated);
      return updated;
    }
    return null;
  }

  const userRef = doc(db, USERS_COLLECTION, uid);
  await setDoc(
    userRef,
    {
      ...normalizedUpdates,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  if (
    normalizedUpdates.fullName &&
    auth.currentUser &&
    auth.currentUser.uid === uid
  ) {
    await updateProfile(auth.currentUser, {
      displayName: normalizedUpdates.fullName,
    });
  }

  return getUserProfile(uid);
}

/**
<<<<<<< HEAD
 * Subscribes to Firebase Auth state changes (or restores local session if .env is not set).
 */
export function subscribeToAuthChanges(onAuthReady) {
  if (!isFirebaseConfigured) {
    let active = true;
    readLocalSession().then((session) => {
      if (active && session) {
        onAuthReady(session);
      }
    });
=======
 * Subscribes to Firebase Auth state changes (or restores the local session in dev demo mode).
 * `onAuthReady` receives the profile, or `null` when nobody is signed in.
 */
export function subscribeToAuthChanges(onAuthReady) {
  let active = true;
  const emit = (value) => {
    if (active) onAuthReady(value);
  };

  if (!isFirebaseConfigured) {
    if (!isLocalDemoModeAllowed) {
      emit(null);
      return () => {
        active = false;
      };
    }
    readLocalSession().then((session) => emit(session || null));
>>>>>>> teammate/main
    return () => {
      active = false;
    };
  }

<<<<<<< HEAD
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      onAuthReady(null);
=======
  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      emit(null);
>>>>>>> teammate/main
      return;
    }

    try {
      const profile = await getUserProfile(firebaseUser.uid);
      if (profile) {
<<<<<<< HEAD
        onAuthReady(profile);
=======
        emit(profile);
>>>>>>> teammate/main
        return;
      }
    } catch (_err) {
      // Fall back to basic Auth user info if profile read fails offline.
    }

<<<<<<< HEAD
    onAuthReady({
=======
    emit({
>>>>>>> teammate/main
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || 'AgriRescue User',
      fullName: firebaseUser.displayName || 'AgriRescue User',
      email: firebaseUser.email || '',
      role: '',
      location: '',
<<<<<<< HEAD
    });
  });
=======
      googleVerified: isGoogleVerifiedInAuth(firebaseUser.uid),
    });
  });

  return () => {
    active = false;
    unsubscribe();
  };
>>>>>>> teammate/main
}
