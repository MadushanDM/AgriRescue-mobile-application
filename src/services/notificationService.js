import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

const NOTIFICATIONS_COLLECTION = 'notifications';
const LOCAL_NOTIFICATIONS_KEY = '@agrirescue_local_notifications_v1';

async function readLocalNotifications() {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_NOTIFICATIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_err) {
    return [];
  }
}

async function writeLocalNotifications(list) {
  try {
    await AsyncStorage.setItem(LOCAL_NOTIFICATIONS_KEY, JSON.stringify(list));
  } catch (_err) {
    // Ignore storage errors in restricted environments.
  }
}

/**
 * Creates an in-app notification for a Buyer or Seller (`recipientUid`).
 */
export async function createNotification({
  recipientUid,
  recipientRole = 'Buyer',
  title,
  message,
  type = 'order',
  orderId = '',
}) {
  if (!recipientUid || !title || !message) {
    return null;
  }

  const record = {
    recipientUid,
    recipientRole,
    title,
    message,
    type,
    orderId,
    read: false,
    createdAtIso: new Date().toISOString(),
  };

  if (!isFirebaseConfigured) {
    const existing = await readLocalNotifications();
    const localItem = { id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ...record };
    await writeLocalNotifications([localItem, ...existing]);
    return localItem;
  }

  const ref = await addDoc(collection(db, NOTIFICATIONS_COLLECTION), {
    ...record,
    createdAt: serverTimestamp(),
  });
  return { id: ref.id, ...record };
}

/**
 * Marks a single notification as read.
 */
export async function markNotificationRead(notificationId) {
  if (!notificationId) return;

  if (!isFirebaseConfigured) {
    const existing = await readLocalNotifications();
    const next = existing.map((n) =>
      n.id === notificationId ? { ...n, read: true } : n
    );
    await writeLocalNotifications(next);
    return;
  }

  await updateDoc(doc(db, NOTIFICATIONS_COLLECTION, notificationId), {
    read: true,
  });
}

/**
 * Marks all notifications for a user as read.
 */
export async function markAllNotificationsRead(recipientUid, notifications = []) {
  if (!recipientUid) return;

  if (!isFirebaseConfigured) {
    const existing = await readLocalNotifications();
    const next = existing.map((n) =>
      n.recipientUid === recipientUid ? { ...n, read: true } : n
    );
    await writeLocalNotifications(next);
    return;
  }

  const unread = notifications.filter((n) => !n.read && n.id);
  await Promise.all(
    unread.map((n) =>
      updateDoc(doc(db, NOTIFICATIONS_COLLECTION, n.id), { read: true })
    )
  );
}

/**
 * Subscribes to notifications for a specific user UID.
 */
export function subscribeNotifications(recipientUid, onUpdate) {
  if (!recipientUid) {
    onUpdate([]);
    return () => {};
  }

  if (!isFirebaseConfigured) {
    readLocalNotifications().then((list) => {
      onUpdate(
        list
          .filter((n) => n.recipientUid === recipientUid)
          .sort((a, b) =>
            String(b.createdAtIso || '').localeCompare(String(a.createdAtIso || ''))
          )
      );
    });
    return () => {};
  }

  const q = query(
    collection(db, NOTIFICATIONS_COLLECTION),
    where('recipientUid', '==', recipientUid)
  );
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) =>
        String(b.createdAtIso || '').localeCompare(String(a.createdAtIso || ''))
      );
    onUpdate(items);
  });
}
