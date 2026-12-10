import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDoc,
  collection,
<<<<<<< HEAD
  deleteDoc,
=======
>>>>>>> teammate/main
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
<<<<<<< HEAD
  updateDoc,
=======
  Timestamp,
>>>>>>> teammate/main
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

const LISTINGS_COLLECTION = 'listings';
const ORDERS_COLLECTION = 'orders';
const LOCAL_LISTINGS_KEY = '@agrirescue_local_listings_v1';
const LOCAL_ORDERS_KEY = '@agrirescue_local_orders_v1';

const SEED_LISTINGS = [
  {
    id: 'seed-1',
    farmerId: 'seed-farmer-1',
    farmerName: 'Green Valley Grower',
    farmName: 'Green Valley Farm',
    farmerRating: '4.8',
    name: 'Fresh Tomatoes',
    category: 'Vegetables',
    quantityKg: 45,
    pricePerKg: 320,
    qualityGrade: 'Grade A',
    harvestDate: '2026-12-04',
    availableUntil: '2026-12-07',
    location: 'Kandy',
    description:
      'Vine-ripened red tomatoes harvested fresh in Kandy, ideal for households and local restaurants.',
    imageEmoji: '🍅',
    imageUri: '',
    status: 'Available',
  },
  {
    id: 'seed-2',
    farmerId: 'seed-farmer-2',
    farmerName: 'Highland Greens',
    farmName: 'Highland Greens',
    farmerRating: '4.9',
    name: 'Fresh Lettuce',
    category: 'Vegetables',
    quantityKg: 15,
    pricePerKg: 280,
    qualityGrade: 'Surplus Rescue',
    harvestDate: '2026-12-05',
    availableUntil: '2026-12-06',
    location: 'Nuwara Eliya',
    description:
      'Crisp highland iceberg and butter lettuce picked this morning and priced for quick rescue.',
    imageEmoji: '🥬',
    imageUri: '',
    status: 'Available',
  },
  {
    id: 'seed-3',
    farmerId: 'seed-farmer-3',
    farmerName: 'Sunrise Harvest',
    farmName: 'Sunrise Harvest',
    farmerRating: '4.7',
    name: 'Organic Carrots',
    category: 'Vegetables',
    quantityKg: 60,
    pricePerKg: 350,
    qualityGrade: 'Grade A',
    harvestDate: '2026-12-03',
    availableUntil: '2026-12-09',
    location: 'Dambulla',
    description:
      'Sweet, crunchy carrots grown naturally with zero synthetic pesticides.',
    imageEmoji: '🥕',
    imageUri: '',
    status: 'Available',
  },
  {
    id: 'seed-4',
    farmerId: 'seed-farmer-4',
    farmerName: 'Kelani Orchard',
    farmName: 'Kelani Orchard',
    farmerRating: '4.8',
    name: 'Ripe Ambul Bananas',
    category: 'Fruits',
    quantityKg: 28,
    pricePerKg: 240,
    qualityGrade: 'Surplus Rescue',
    harvestDate: '2026-12-04',
    availableUntil: '2026-12-06',
    location: 'Colombo',
    description:
      'Naturally ripened sweet Ambul bananas from surplus weekly harvest, ready for same-day pickup.',
    imageEmoji: '🍌',
    imageUri: '',
    status: 'Available',
  },
];

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function readLocalArray(key, fallback = []) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_err) {
    return fallback;
  }
}

<<<<<<< HEAD
=======
// Local (dev demo) mode has no realtime database, so writes notify subscribers
// manually. This keeps every screen in sync without re-creating listeners.
const localListeners = new Set();

function notifyLocalChange() {
  localListeners.forEach((run) => run());
}

>>>>>>> teammate/main
async function writeLocalArray(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (_err) {
    // Ignore storage errors in restricted environments.
  }
<<<<<<< HEAD
=======
  notifyLocalChange();
}

function subscribeLocal(key, fallback, select, onUpdate) {
  let active = true;
  const run = () => {
    readLocalArray(key, fallback).then((list) => {
      if (active) onUpdate(select(list));
    });
  };
  localListeners.add(run);
  run();
  return () => {
    active = false;
    localListeners.delete(run);
  };
}

const ORDER_EXPIRY_MS = 48 * 60 * 60 * 1000;
const CATEGORIES = ['Vegetables', 'Fruits', 'Grains', 'Herbs', 'Spices'];
const QUALITY_GRADES = ['Grade A', 'Grade B', 'Surplus Rescue'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function expiryToMillis(value) {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  if (typeof value.toMillis === 'function') return value.toMillis();
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * True when a Pending order request has passed its 48-hour response window.
 * Expired requests can no longer be accepted; the buyer can still cancel them.
 */
export function isOrderExpired(order) {
  if (!order || order.status !== 'Pending') return false;
  const expiresAt = expiryToMillis(order.expiresAt);
  return expiresAt > 0 && Date.now() > expiresAt;
>>>>>>> teammate/main
}

function mapSnapshotDocs(snapshot) {
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

/**
 * Creates a produce listing owned by the authenticated farmer (`farmerId`).
 */
export async function createListing({
  farmerId,
  farmerName,
  farmName,
  product,
}) {
  if (!farmerId) {
    throw new Error('Authenticated farmer UID is required to add a listing.');
  }
<<<<<<< HEAD
  const quantityKg = Number(product.quantityKg);
  const pricePerKg = Number(product.pricePerKg);
  if (!Number.isFinite(quantityKg) || quantityKg <= 0) {
    throw new Error('Quantity in kg must be greater than 0.');
  }
  if (!Number.isFinite(pricePerKg) || pricePerKg <= 0) {
    throw new Error('Price per kg in LKR must be greater than 0.');
  }
=======
  const name = String(product?.name || '').trim();
  const location = String(product?.location || '').trim();
  const quantityKg = Number(product?.quantityKg);
  const pricePerKg = Number(product?.pricePerKg);
  const imageUri = String(product?.imageUri || '').trim();

  if (!name || name.length > 80) {
    throw new Error('Product name is required (max 80 characters).');
  }
  if (!CATEGORIES.includes(product?.category)) {
    throw new Error('Please choose a valid category.');
  }
  if (!QUALITY_GRADES.includes(product?.qualityGrade)) {
    throw new Error('Please choose a valid quality grade.');
  }
  if (!Number.isFinite(quantityKg) || quantityKg <= 0 || quantityKg > 100000) {
    throw new Error('Quantity in kg must be between 0 and 100,000.');
  }
  if (!Number.isFinite(pricePerKg) || pricePerKg <= 0 || pricePerKg > 10000000) {
    throw new Error('Price per kg in LKR must be greater than 0.');
  }
  if (!location || location.length > 100) {
    throw new Error('Location is required (max 100 characters).');
  }
  if (
    !DATE_REGEX.test(String(product?.harvestDate || '')) ||
    !DATE_REGEX.test(String(product?.availableUntil || ''))
  ) {
    throw new Error('Dates must use the format YYYY-MM-DD.');
  }
  if (imageUri && !/^https:\/\//i.test(imageUri)) {
    throw new Error('Image URL must start with https://');
  }
  if (imageUri.length > 1000) {
    throw new Error('Image URL is too long.');
  }
  const description = String(product?.description || '').trim().slice(0, 1000);
>>>>>>> teammate/main

  const baseRecord = {
    farmerId,
    farmerName: farmerName || 'AgriRescue Farmer',
    farmName: farmName || `${farmerName || 'Local'} Farm`,
<<<<<<< HEAD
    farmerRating: '4.9',
    name: product.name.trim(),
=======
    name,
>>>>>>> teammate/main
    category: product.category,
    quantityKg,
    pricePerKg,
    qualityGrade: product.qualityGrade,
    harvestDate: product.harvestDate,
    availableUntil: product.availableUntil,
<<<<<<< HEAD
    location: product.location.trim(),
    description:
      product.description ||
      `Fresh ${product.name.trim().toLowerCase()} harvested on ${product.harvestDate} in ${product.location.trim()}.`,
    imageEmoji: product.imageEmoji || '🌱',
    imageUri: product.imageUri || '',
=======
    location,
    description:
      description ||
      `Fresh ${name.toLowerCase()} harvested on ${product.harvestDate} in ${location}.`,
    imageEmoji: product.imageEmoji || '🌱',
    imageUri,
>>>>>>> teammate/main
    status: 'Available',
  };

  if (!isFirebaseConfigured) {
    const listings = await readLocalArray(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
    const localRecord = { id: `local-list-${Date.now()}`, ...baseRecord };
    await writeLocalArray(LOCAL_LISTINGS_KEY, [localRecord, ...listings]);
    return localRecord;
  }

  const docRef = await addDoc(collection(db, LISTINGS_COLLECTION), {
    ...baseRecord,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { id: docRef.id, ...baseRecord };
}

/**
 * Updates listing status (`Available` / `Sold`) after verifying farmer ownership.
 */
export async function updateListingStatus(listingId, farmerId, nextStatus) {
  if (!listingId || !farmerId) {
    throw new Error('Listing ID and farmer UID are required.');
  }
<<<<<<< HEAD

  if (!isFirebaseConfigured) {
    const listings = await readLocalArray(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
    const updated = listings.map((item) => {
      if (item.id !== listingId) return item;
      if (item.farmerId !== farmerId) {
        throw new Error('You can only modify your own listings.');
      }
      return { ...item, status: nextStatus };
    });
    await writeLocalArray(LOCAL_LISTINGS_KEY, updated);
=======
  if (nextStatus !== 'Available' && nextStatus !== 'Sold') {
    throw new Error('Unsupported listing status.');
  }

  if (!isFirebaseConfigured) {
    const listings = await readLocalArray(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
    const target = listings.find((item) => item.id === listingId);
    if (!target) throw new Error('Listing not found.');
    if (target.farmerId !== farmerId) {
      throw new Error('You can only modify your own listings.');
    }
    if (nextStatus === 'Available' && Number(target.quantityKg) <= 0) {
      throw new Error('This listing has no stock left. Add a new listing instead.');
    }
    await writeLocalArray(
      LOCAL_LISTINGS_KEY,
      listings.map((item) =>
        item.id === listingId ? { ...item, status: nextStatus } : item
      )
    );
>>>>>>> teammate/main
    return;
  }

  const listingRef = doc(db, LISTINGS_COLLECTION, listingId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(listingRef);
    if (!snap.exists()) {
      throw new Error('Listing not found.');
    }
<<<<<<< HEAD
    if (snap.data().farmerId !== farmerId) {
      throw new Error('You can only modify your own listings.');
    }
=======
    const data = snap.data();
    if (data.farmerId !== farmerId) {
      throw new Error('You can only modify your own listings.');
    }
    if (nextStatus === 'Available' && Number(data.quantityKg) <= 0) {
      throw new Error('This listing has no stock left. Add a new listing instead.');
    }
>>>>>>> teammate/main
    tx.update(listingRef, {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  });
}

/**
 * Deletes a listing owned by the authenticated farmer.
 */
export async function deleteListing(listingId, farmerId) {
  if (!listingId || !farmerId) {
    throw new Error('Listing ID and farmer UID are required.');
  }

  if (!isFirebaseConfigured) {
    const listings = await readLocalArray(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
    const target = listings.find((item) => item.id === listingId);
    if (target && target.farmerId !== farmerId) {
      throw new Error('You can only delete your own listings.');
    }
    await writeLocalArray(
      LOCAL_LISTINGS_KEY,
      listings.filter((item) => item.id !== listingId)
    );
    return;
  }

  const listingRef = doc(db, LISTINGS_COLLECTION, listingId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(listingRef);
    if (!snap.exists()) return;
    if (snap.data().farmerId !== farmerId) {
      throw new Error('You can only delete your own listings.');
    }
    tx.delete(listingRef);
  });
}

/**
 * Places a Pending order request after validating listing availability and stock inside a transaction.
<<<<<<< HEAD
 * Does not mutate the farmer's listing directly; stock is decremented when the farmer accepts.
=======
 * The farmerId, unit price and total are always taken from the listing, never from the client UI.
 * Stock is decremented when the farmer accepts.
>>>>>>> teammate/main
 */
export async function placeOrderRequest({
  buyerId,
  buyerName,
  listingId,
  quantityKg,
}) {
  if (!buyerId) {
    throw new Error('Authenticated buyer UID is required to place an order.');
  }
<<<<<<< HEAD
=======
  if (!listingId) {
    throw new Error('Listing ID is required to place an order.');
  }
>>>>>>> teammate/main
  const requestedQty = Number(quantityKg);
  if (!Number.isFinite(requestedQty) || requestedQty <= 0) {
    throw new Error('Order quantity must be greater than 0.');
  }

  if (!isFirebaseConfigured) {
    const listings = await readLocalArray(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
    const listing = listings.find((item) => item.id === listingId);
<<<<<<< HEAD
    if (!listing) throw new Error('Product listing not found.');
=======
    if (!listing) throw new Error('This item is no longer available.');
    if (listing.farmerId === buyerId) {
      throw new Error('You cannot order your own produce.');
    }
>>>>>>> teammate/main
    if (listing.status !== 'Available' || Number(listing.quantityKg) < requestedQty) {
      throw new Error('Requested quantity exceeds available stock.');
    }

    const orders = await readLocalArray(LOCAL_ORDERS_KEY, []);
    const newOrder = {
      id: `local-ord-${Date.now()}`,
      buyerId,
      buyerName: buyerName || 'AgriRescue Buyer',
      farmerId: listing.farmerId,
      farmName: listing.farmName || 'Local Grower',
      location: listing.location,
      listingId: listing.id,
      productName: listing.name,
      imageEmoji: listing.imageEmoji || '🌱',
      quantityKg: requestedQty,
      pricePerKg: Number(listing.pricePerKg),
      totalLkr: requestedQty * Number(listing.pricePerKg),
      orderDate: getTodayDateString(),
      status: 'Pending',
<<<<<<< HEAD
      verified: false,
=======
      buyerConfirmed: false,
      farmerConfirmed: false,
      verified: false,
      expiresAt: Date.now() + ORDER_EXPIRY_MS,
>>>>>>> teammate/main
    };
    await writeLocalArray(LOCAL_ORDERS_KEY, [newOrder, ...orders]);
    return newOrder;
  }

  const listingRef = doc(db, LISTINGS_COLLECTION, listingId);
  const orderRef = doc(collection(db, ORDERS_COLLECTION));

<<<<<<< HEAD
  const createdOrder = await runTransaction(db, async (tx) => {
    const listingSnap = await tx.get(listingRef);
    if (!listingSnap.exists()) {
      throw new Error('Product listing no longer exists.');
    }
    const listing = listingSnap.data();
=======
  return runTransaction(db, async (tx) => {
    const listingSnap = await tx.get(listingRef);
    if (!listingSnap.exists()) {
      throw new Error('This item is no longer available.');
    }
    const listing = listingSnap.data();
    if (listing.farmerId === buyerId) {
      throw new Error('You cannot order your own produce.');
    }
>>>>>>> teammate/main
    const availableQty = Number(listing.quantityKg) || 0;
    if (listing.status !== 'Available' || availableQty <= 0) {
      throw new Error('This produce listing is currently unavailable.');
    }
    if (requestedQty > availableQty) {
      throw new Error(
        `Only ${availableQty} kg available for ${listing.name}.`
      );
    }

<<<<<<< HEAD
    const totalLkr = requestedQty * Number(listing.pricePerKg);
=======
    const pricePerKg = Number(listing.pricePerKg);
>>>>>>> teammate/main
    const orderPayload = {
      buyerId,
      buyerName: buyerName || 'AgriRescue Buyer',
      farmerId: listing.farmerId,
      farmName: listing.farmName || 'Local Grower',
      location: listing.location || '',
      listingId,
      productName: listing.name,
      imageEmoji: listing.imageEmoji || '🌱',
      quantityKg: requestedQty,
<<<<<<< HEAD
      pricePerKg: Number(listing.pricePerKg),
      totalLkr,
      orderDate: getTodayDateString(),
      status: 'Pending',
      verified: false,
=======
      pricePerKg,
      totalLkr: requestedQty * pricePerKg,
      orderDate: getTodayDateString(),
      status: 'Pending',
      buyerConfirmed: false,
      farmerConfirmed: false,
      verified: false,
      expiresAt: Timestamp.fromMillis(Date.now() + ORDER_EXPIRY_MS),
>>>>>>> teammate/main
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    tx.set(orderRef, orderPayload);
    return { id: orderRef.id, ...orderPayload };
  });
<<<<<<< HEAD

  return createdOrder;
=======
>>>>>>> teammate/main
}

/**
 * Farmer accepts a Pending order inside a Firestore transaction, validating and
 * atomically decrementing the farmer's listing stock.
 */
export async function acceptOrder(orderId, farmerId) {
  if (!orderId || !farmerId) {
    throw new Error('Order ID and farmer UID are required.');
  }

  if (!isFirebaseConfigured) {
    const orders = await readLocalArray(LOCAL_ORDERS_KEY, []);
    const listings = await readLocalArray(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
    const order = orders.find((o) => o.id === orderId);
    if (!order) throw new Error('Order not found.');
    if (order.farmerId !== farmerId) throw new Error('Not authorized.');
    if (order.status !== 'Pending') {
      throw new Error('Only Pending orders can be accepted.');
    }
<<<<<<< HEAD
=======
    if (isOrderExpired(order)) {
      throw new Error('This order request has expired.');
    }
>>>>>>> teammate/main

    const listing = listings.find((l) => l.id === order.listingId);
    if (!listing || Number(listing.quantityKg) < Number(order.quantityKg)) {
      throw new Error('Insufficient stock remaining to accept this order.');
    }

    const nextQty = Number(listing.quantityKg) - Number(order.quantityKg);
    const nextListings = listings.map((l) =>
      l.id === listing.id
<<<<<<< HEAD
        ? { ...l, quantityKg: nextQty, status: nextQty === 0 ? 'Sold' : 'Available' }
        : l
    );
    const nextOrders = orders.map((o) =>
      o.id === orderId ? { ...o, status: 'Accepted', verified: false } : o
=======
        ? { ...l, quantityKg: nextQty, status: nextQty === 0 ? 'Sold' : l.status }
        : l
    );
    const nextOrders = orders.map((o) =>
      o.id === orderId ? { ...o, status: 'Accepted' } : o
>>>>>>> teammate/main
    );
    await writeLocalArray(LOCAL_LISTINGS_KEY, nextListings);
    await writeLocalArray(LOCAL_ORDERS_KEY, nextOrders);
    return;
  }

  const orderRef = doc(db, ORDERS_COLLECTION, orderId);

  await runTransaction(db, async (tx) => {
    const orderSnap = await tx.get(orderRef);
    if (!orderSnap.exists()) {
      throw new Error('Order not found.');
    }
    const order = orderSnap.data();
    if (order.farmerId !== farmerId) {
      throw new Error('Only the listing farmer can accept this order.');
    }
    if (order.status !== 'Pending') {
      throw new Error('Only Pending orders can be accepted.');
    }
<<<<<<< HEAD
=======
    if (isOrderExpired(order)) {
      throw new Error('This order request has expired.');
    }
>>>>>>> teammate/main

    const listingRef = doc(db, LISTINGS_COLLECTION, order.listingId);
    const listingSnap = await tx.get(listingRef);
    if (!listingSnap.exists()) {
      throw new Error('Associated produce listing not found.');
    }
    const listing = listingSnap.data();
    const availableQty = Number(listing.quantityKg) || 0;
    const orderQty = Number(order.quantityKg) || 0;

    if (availableQty < orderQty) {
      throw new Error(
        `Insufficient stock (${availableQty} kg left) for ${orderQty} kg order.`
      );
    }

    const nextQty = availableQty - orderQty;
    tx.update(listingRef, {
      quantityKg: nextQty,
<<<<<<< HEAD
      status: nextQty === 0 ? 'Sold' : 'Available',
=======
      ...(nextQty === 0 ? { status: 'Sold' } : {}),
>>>>>>> teammate/main
      updatedAt: serverTimestamp(),
    });
    tx.update(orderRef, {
      status: 'Accepted',
<<<<<<< HEAD
      verified: false,
=======
>>>>>>> teammate/main
      updatedAt: serverTimestamp(),
    });
  });
}

/**
<<<<<<< HEAD
 * Updates order status (`Rejected`, `Cancelled`, or `Completed` with `verified: true`).
 */
export async function updateOrderStatus(orderId, actorUid, nextStatus) {
  if (!orderId || !actorUid) {
    throw new Error('Order ID and authenticated UID are required.');
  }
  const allowedTargets = ['Rejected', 'Cancelled', 'Completed'];
  if (!allowedTargets.includes(nextStatus)) {
    throw new Error(`Unsupported order status transition: ${nextStatus}`);
  }

  const isCompleted = nextStatus === 'Completed';

  if (!isFirebaseConfigured) {
    const orders = await readLocalArray(LOCAL_ORDERS_KEY, []);
    const nextOrders = orders.map((o) => {
      if (o.id !== orderId) return o;
      if (nextStatus === 'Rejected' && (o.farmerId !== actorUid || o.status !== 'Pending')) {
        throw new Error('Only the farmer can reject a Pending order.');
      }
      if (nextStatus === 'Cancelled' && (o.buyerId !== actorUid || o.status !== 'Pending')) {
        throw new Error('Only the buyer can cancel a Pending order.');
      }
      if (
        nextStatus === 'Completed' &&
        ((o.buyerId !== actorUid && o.farmerId !== actorUid) || o.status !== 'Accepted')
      ) {
        throw new Error('Only Accepted orders can be marked Completed.');
      }
      return { ...o, status: nextStatus, verified: isCompleted };
    });
    await writeLocalArray(LOCAL_ORDERS_KEY, nextOrders);
=======
 * Rejects (farmer, Pending), cancels (buyer, Pending) or cancels an Accepted
 * order (farmer only). Cancelling an Accepted order returns the reserved kg to
 * the listing in the same transaction.
 */
export async function cancelOrRejectOrder(orderId, actorUid, nextStatus) {
  if (!orderId || !actorUid) {
    throw new Error('Order ID and authenticated UID are required.');
  }
  if (nextStatus !== 'Rejected' && nextStatus !== 'Cancelled') {
    throw new Error(`Unsupported order status transition: ${nextStatus}`);
  }

  const validate = (order) => {
    if (!order) throw new Error('Order not found.');
    if (nextStatus === 'Rejected') {
      if (order.farmerId !== actorUid || order.status !== 'Pending') {
        throw new Error('Only the farmer can reject a Pending order.');
      }
      return false;
    }
    if (order.status === 'Pending' && order.buyerId === actorUid) {
      return false;
    }
    if (order.status === 'Accepted' && order.farmerId === actorUid) {
      return true; // needs stock restore
    }
    throw new Error(
      'Buyers can cancel Pending orders; farmers can cancel Accepted orders.'
    );
  };

  if (!isFirebaseConfigured) {
    const orders = await readLocalArray(LOCAL_ORDERS_KEY, []);
    const order = orders.find((o) => o.id === orderId);
    const restoreStock = validate(order);
    if (restoreStock) {
      const listings = await readLocalArray(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
      await writeLocalArray(
        LOCAL_LISTINGS_KEY,
        listings.map((l) => {
          if (l.id !== order.listingId) return l;
          const wasEmpty = Number(l.quantityKg) <= 0;
          return {
            ...l,
            quantityKg: Number(l.quantityKg) + Number(order.quantityKg),
            status: wasEmpty ? 'Available' : l.status,
          };
        })
      );
    }
    await writeLocalArray(
      LOCAL_ORDERS_KEY,
      orders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
>>>>>>> teammate/main
    return;
  }

  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
<<<<<<< HEAD
  await updateDoc(orderRef, {
    status: nextStatus,
    verified: isCompleted,
    updatedAt: serverTimestamp(),
=======
  await runTransaction(db, async (tx) => {
    const orderSnap = await tx.get(orderRef);
    const order = orderSnap.exists() ? orderSnap.data() : null;
    const restoreStock = validate(order);

    if (restoreStock) {
      const listingRef = doc(db, LISTINGS_COLLECTION, order.listingId);
      const listingSnap = await tx.get(listingRef);
      if (listingSnap.exists()) {
        const listing = listingSnap.data();
        const currentQty = Number(listing.quantityKg) || 0;
        tx.update(listingRef, {
          quantityKg: currentQty + Number(order.quantityKg),
          ...(currentQty <= 0 ? { status: 'Available' } : {}),
          updatedAt: serverTimestamp(),
        });
      }
    }

    tx.update(orderRef, {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
>>>>>>> teammate/main
  });
}

/**
<<<<<<< HEAD
 * Subscribes to listings owned by a specific farmer UID.
 */
export function subscribeFarmerListings(farmerId, onUpdate) {
=======
 * Records the caller's confirmation that an Accepted order was handed over.
 * The order only becomes `Completed` (and `verified`) once BOTH the buyer and
 * the farmer have confirmed, so neither side can complete it alone.
 */
export async function confirmOrderCompletion(orderId, actorUid) {
  if (!orderId || !actorUid) {
    throw new Error('Order ID and authenticated UID are required.');
  }

  const buildUpdate = (order) => {
    if (!order) throw new Error('Order not found.');
    if (order.status !== 'Accepted') {
      throw new Error('Only Accepted orders can be confirmed.');
    }
    const isBuyer = order.buyerId === actorUid;
    const isFarmer = order.farmerId === actorUid;
    if (!isBuyer && !isFarmer) {
      throw new Error('You are not part of this order.');
    }
    const buyerConfirmed = isBuyer ? true : Boolean(order.buyerConfirmed);
    const farmerConfirmed = isFarmer ? true : Boolean(order.farmerConfirmed);
    const both = buyerConfirmed && farmerConfirmed;
    return {
      buyerConfirmed,
      farmerConfirmed,
      status: both ? 'Completed' : 'Accepted',
      verified: both,
    };
  };

  if (!isFirebaseConfigured) {
    const orders = await readLocalArray(LOCAL_ORDERS_KEY, []);
    const order = orders.find((o) => o.id === orderId);
    const update = buildUpdate(order);
    await writeLocalArray(
      LOCAL_ORDERS_KEY,
      orders.map((o) => (o.id === orderId ? { ...o, ...update } : o))
    );
    return;
  }

  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(orderRef);
    const update = buildUpdate(snap.exists() ? snap.data() : null);
    tx.update(orderRef, { ...update, updatedAt: serverTimestamp() });
  });
}

/**
 * Backwards-compatible wrapper for order status changes.
 * `Completed` means "I confirm the hand-over" (see confirmOrderCompletion).
 */
export async function updateOrderStatus(orderId, actorUid, nextStatus) {
  if (nextStatus === 'Completed') {
    return confirmOrderCompletion(orderId, actorUid);
  }
  return cancelOrRejectOrder(orderId, actorUid, nextStatus);
}

/**
 * Subscribes to listings owned by a specific farmer UID.
 */
export function subscribeFarmerListings(farmerId, onUpdate, onError) {
>>>>>>> teammate/main
  if (!farmerId) {
    onUpdate([]);
    return () => {};
  }

  if (!isFirebaseConfigured) {
<<<<<<< HEAD
    readLocalArray(LOCAL_LISTINGS_KEY, SEED_LISTINGS).then((list) => {
      onUpdate(list.filter((item) => item.farmerId === farmerId));
    });
    return () => {};
=======
    return subscribeLocal(
      LOCAL_LISTINGS_KEY,
      SEED_LISTINGS,
      (list) => list.filter((item) => item.farmerId === farmerId),
      onUpdate
    );
>>>>>>> teammate/main
  }

  const q = query(
    collection(db, LISTINGS_COLLECTION),
    where('farmerId', '==', farmerId)
  );
<<<<<<< HEAD
  return onSnapshot(q, (snapshot) => {
    onUpdate(mapSnapshotDocs(snapshot));
  });
=======
  return onSnapshot(
    q,
    (snapshot) => onUpdate(mapSnapshotDocs(snapshot)),
    (error) => onError && onError(error)
  );
>>>>>>> teammate/main
}

/**
 * Subscribes to all available produce listings (`status == 'Available'` and `quantityKg > 0`).
 */
<<<<<<< HEAD
export function subscribeAvailableListings(onUpdate) {
  if (!isFirebaseConfigured) {
    readLocalArray(LOCAL_LISTINGS_KEY, SEED_LISTINGS).then((list) => {
      onUpdate(
        list.filter(
          (item) => item.status === 'Available' && Number(item.quantityKg) > 0
        )
      );
    });
    return () => {};
=======
export function subscribeAvailableListings(onUpdate, onError) {
  if (!isFirebaseConfigured) {
    return subscribeLocal(
      LOCAL_LISTINGS_KEY,
      SEED_LISTINGS,
      (list) =>
        list.filter(
          (item) => item.status === 'Available' && Number(item.quantityKg) > 0
        ),
      onUpdate
    );
>>>>>>> teammate/main
  }

  const q = query(
    collection(db, LISTINGS_COLLECTION),
    where('status', '==', 'Available')
  );
<<<<<<< HEAD
  return onSnapshot(q, (snapshot) => {
    const items = mapSnapshotDocs(snapshot).filter(
      (item) => Number(item.quantityKg) > 0
    );
    onUpdate(items);
  });
=======
  return onSnapshot(
    q,
    (snapshot) => {
      onUpdate(
        mapSnapshotDocs(snapshot).filter((item) => Number(item.quantityKg) > 0)
      );
    },
    (error) => onError && onError(error)
  );
>>>>>>> teammate/main
}

/**
 * Subscribes to orders belonging to a specific farmer UID.
 */
<<<<<<< HEAD
export function subscribeFarmerOrders(farmerId, onUpdate) {
=======
export function subscribeFarmerOrders(farmerId, onUpdate, onError) {
>>>>>>> teammate/main
  if (!farmerId) {
    onUpdate([]);
    return () => {};
  }

  if (!isFirebaseConfigured) {
<<<<<<< HEAD
    readLocalArray(LOCAL_ORDERS_KEY, []).then((orders) => {
      onUpdate(orders.filter((o) => o.farmerId === farmerId));
    });
    return () => {};
=======
    return subscribeLocal(
      LOCAL_ORDERS_KEY,
      [],
      (orders) => orders.filter((o) => o.farmerId === farmerId),
      onUpdate
    );
>>>>>>> teammate/main
  }

  const q = query(
    collection(db, ORDERS_COLLECTION),
    where('farmerId', '==', farmerId)
  );
<<<<<<< HEAD
  return onSnapshot(q, (snapshot) => {
    onUpdate(mapSnapshotDocs(snapshot));
  });
=======
  return onSnapshot(
    q,
    (snapshot) => onUpdate(mapSnapshotDocs(snapshot)),
    (error) => onError && onError(error)
  );
>>>>>>> teammate/main
}

/**
 * Subscribes to orders placed by a specific buyer UID.
 */
<<<<<<< HEAD
export function subscribeBuyerOrders(buyerId, onUpdate) {
=======
export function subscribeBuyerOrders(buyerId, onUpdate, onError) {
>>>>>>> teammate/main
  if (!buyerId) {
    onUpdate([]);
    return () => {};
  }

  if (!isFirebaseConfigured) {
<<<<<<< HEAD
    readLocalArray(LOCAL_ORDERS_KEY, []).then((orders) => {
      onUpdate(orders.filter((o) => o.buyerId === buyerId));
    });
    return () => {};
=======
    return subscribeLocal(
      LOCAL_ORDERS_KEY,
      [],
      (orders) => orders.filter((o) => o.buyerId === buyerId),
      onUpdate
    );
>>>>>>> teammate/main
  }

  const q = query(
    collection(db, ORDERS_COLLECTION),
    where('buyerId', '==', buyerId)
  );
<<<<<<< HEAD
  return onSnapshot(q, (snapshot) => {
    onUpdate(mapSnapshotDocs(snapshot));
  });
}
=======
  return onSnapshot(
    q,
    (snapshot) => onUpdate(mapSnapshotDocs(snapshot)),
    (error) => onError && onError(error)
  );
}
/**
 * Lets a buyer permanently delete one of their own Cancelled/Rejected orders.
 */
export async function deleteCancelledOrder(orderId, buyerId) {
  if (!orderId || !buyerId) {
    throw new Error('Order ID and authenticated UID are required.');
  }

  const validate = (order) => {
    if (order.buyerId !== buyerId) {
      throw new Error('You can only delete your own orders.');
    }
    if (order.status !== 'Cancelled' && order.status !== 'Rejected') {
      throw new Error('Only cancelled orders can be deleted.');
    }
  };

  if (!isFirebaseConfigured) {
    const orders = await readLocalArray(LOCAL_ORDERS_KEY, []);
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    validate(order);
    await writeLocalArray(
      LOCAL_ORDERS_KEY,
      orders.filter((o) => o.id !== orderId)
    );
    return;
  }

  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(orderRef);
    if (!snap.exists()) return;
    validate(snap.data());
    tx.delete(orderRef);
  });
}
>>>>>>> teammate/main
