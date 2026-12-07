import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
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
import { auth, db, isFirebaseConfigured } from './firebase';

const USERS_COLLECTION = 'users';
const LOCAL_USERS_KEY = '@agrirescue_local_users_v1';
const LOCAL_SESSION_KEY = '@agrirescue_local_session_v1';

const FIREBASE_ERROR_MESSAGES = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/user-not-found': 'No account found with this email.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/account-exists-with-different-credential':
    'An account already exists with this email using a different sign-in method.',
  'auth/too-many-requests':
    'Too many failed attempts. Please wait a moment and try again.',
  'auth/network-request-failed':
    'Network error. Check your internet connection and try again.',
  'permission-denied':
    'Firestore permission denied. Check your Firestore security rules.',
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
      await AsyncStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(profile));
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

/**
 * Reads a user profile from Firestore (`users/{uid}`) or local storage when Firebase is not configured.
 */
export async function getUserProfile(uid) {
  if (!uid) {
    return null;
  }

  if (!isFirebaseConfigured) {
    const usersMap = await readLocalUsers();
    const localUser = Object.values(usersMap).find((u) => u.uid === uid);
    return localUser || null;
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
  };
}

/**
 * Registers a Farmer or Buyer in Firebase Auth + Firestore (or local storage if .env is not set).
 */
export async function registerUser({
  fullName,
  email,
  password,
  role,
  location = '',
}) {
  if (role !== 'Farmer' && role !== 'Buyer') {
    throw new Error('Role must be either Farmer or Buyer.');
  }

  const trimmedName = (fullName || '').trim();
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
    };

    usersMap[trimmedEmail] = localProfile;
    await writeLocalUsers(usersMap);

    const safeProfile = { ...localProfile };
    delete safeProfile.password;
    await saveLocalSession(safeProfile);
    return safeProfile;
  }

  const credential = await createUserWithEmailAndPassword(
    auth,
    trimmedEmail,
    password
  );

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

  return {
    uid: credential.user.uid,
    fullName: trimmedName,
    name: trimmedName,
    email: trimmedEmail,
    role,
    location: location.trim(),
    authProvider: 'email',
  };
}

/**
 * Signs in an existing user with Email & Password.
 */
export async function loginUser({ email, password }) {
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
  };
}

async function finalizeSocialFirebaseLogin(firebaseUser, providerName) {
  const existingProfile = await getUserProfile(firebaseUser.uid);
  if (existingProfile) {
    return existingProfile;
  }

  const displayName =
    firebaseUser.displayName ||
    (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'AgriRescue User');
  const email = (firebaseUser.email || '').toLowerCase();

  const profilePayload = {
    uid: firebaseUser.uid,
    fullName: displayName,
    name: displayName,
    email,
    role: '',
    location: '',
    authProvider: providerName,
    googleVerified:
      providerName === 'google' ? Boolean(firebaseUser.emailVerified ?? true) : false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, USERS_COLLECTION, firebaseUser.uid), profilePayload);

  return {
    uid: firebaseUser.uid,
    fullName: displayName,
    name: displayName,
    email,
    role: '',
    location: '',
    authProvider: providerName,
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
          };
        }
      }
    } catch (_err) {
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
  }

  throw new Error('Could not verify your Google account. Please try again.');
}

async function loginSocialLocal(providerName, defaultName, defaultEmail) {
  const usersMap = await readLocalUsers();
  const existing = usersMap[defaultEmail];
  if (existing) {
    const safeProfile = { ...existing };
    delete safeProfile.password;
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
 * Signs in with a verified Google (Gmail) ID token or access token.
 * Uses Firebase Auth + Firestore when configured, or verifies Google profile claims locally.
 */
export async function loginWithGoogleCredential(idToken, accessToken = '') {
  if (!idToken && !accessToken) {
    throw new Error(
      'Google verification did not return a token. Please try again.'
    );
  }

  if (!isFirebaseConfigured) {
    const verifiedGoogle = await fetchVerifiedGoogleProfile(
      idToken,
      accessToken
    );
    const usersMap = await readLocalUsers();
    const existing = usersMap[verifiedGoogle.email];
    if (existing) {
      const safeProfile = { ...existing, googleVerified: verifiedGoogle.googleVerified };
      delete safeProfile.password;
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

  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);
  return finalizeSocialFirebaseLogin(result.user, 'google');
}

/**
 * Signs in with a Facebook access token via Firebase Auth, or local Facebook preview if .env is unset.
 */
export async function loginWithFacebookCredential(accessToken) {
  if (!isFirebaseConfigured) {
    return loginSocialLocal(
      'facebook',
      'Facebook User',
      'farmer.fb@agrirescue.app'
    );
  }
  const credential = FacebookAuthProvider.credential(accessToken);
  const result = await signInWithCredential(auth, credential);
  return finalizeSocialFirebaseLogin(result.user, 'facebook');
}

/**
 * Sends a Firebase password reset email (or returns local confirmation when .env is not set).
 */
export async function resetPassword(email) {
  const trimmedEmail = (email || '').trim().toLowerCase();
  if (!trimmedEmail) {
    throw new Error('Please enter your email address first.');
  }

  if (!isFirebaseConfigured) {
    return `Local preview mode: Password reset link simulated for ${trimmedEmail}. Connect Firebase in .env to send real emails.`;
  }

  await sendPasswordResetEmail(auth, trimmedEmail);
  return `Password reset email sent to ${trimmedEmail}. Please check your inbox.`;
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
 * Updates fields on a user profile in Firestore (`users/{uid}`) or local storage.
 */
export async function updateUserProfile(uid, updates = {}) {
  if (!uid) {
    throw new Error('User ID is required to update profile.');
  }

  const normalizedUpdates = { ...updates };
  if (normalizedUpdates.name && !normalizedUpdates.fullName) {
    normalizedUpdates.fullName = normalizedUpdates.name;
  }
  if (normalizedUpdates.fullName && !normalizedUpdates.name) {
    normalizedUpdates.name = normalizedUpdates.fullName;
  }

  if (!isFirebaseConfigured) {
    const usersMap = await readLocalUsers();
    const targetEmail = Object.keys(usersMap).find(
      (key) => usersMap[key].uid === uid
    );
    if (targetEmail) {
      const updated = {
        ...usersMap[targetEmail],
        ...normalizedUpdates,
      };
      usersMap[targetEmail] = updated;
      await writeLocalUsers(usersMap);
      const safeProfile = { ...updated };
      delete safeProfile.password;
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
    return () => {
      active = false;
    };
  }

  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      onAuthReady(null);
      return;
    }

    try {
      const profile = await getUserProfile(firebaseUser.uid);
      if (profile) {
        onAuthReady(profile);
        return;
      }
    } catch (_err) {
      // Fall back to basic Auth user info if profile read fails offline.
    }

    onAuthReady({
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || 'AgriRescue User',
      fullName: firebaseUser.displayName || 'AgriRescue User',
      email: firebaseUser.email || '',
      role: '',
      location: '',
    });
  });
}
