import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

const LISTINGS_COLLECTION = 'listings';
const ORDERS_COLLECTION = 'orders';
const REVIEWS_COLLECTION = 'reviews';
const LOCAL_LISTINGS_KEY = '@agrirescue_local_listings_v1';
const LOCAL_ORDERS_KEY = '@agrirescue_local_orders_v1';
const LOCAL_REVIEWS_KEY = '@agrirescue_local_reviews_v1';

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

async function writeLocalArray(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (_err) {
    // Ignore storage errors in restricted environments.
  }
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
  farmerContact = '',
  farmerPhotoUri = '',
  farmerExperience = '',
  product,
}) {
  if (!farmerId) {
    throw new Error('Authenticated farmer UID is required to add a listing.');
  }
  const quantityKg = Number(product.quantityKg);
  const pricePerKg = Number(product.pricePerKg);
  if (!Number.isFinite(quantityKg) || quantityKg <= 0) {
    throw new Error('Quantity in kg must be greater than 0.');
  }
  if (!Number.isFinite(pricePerKg) || pricePerKg <= 0) {
    throw new Error('Price per kg in LKR must be greater than 0.');
  }

  const baseRecord = {
    farmerId,
    farmerName: farmerName || 'AgriRescue Farmer',
    farmName: farmName || `${farmerName || 'Local'} Farm`,
    farmerContact: farmerContact || '',
    farmerPhotoUri: farmerPhotoUri || '',
    farmerExperience: farmerExperience || '',
    farmerRating: '4.9',
    name: product.name.trim(),
    category: product.category,
    quantityKg,
    pricePerKg,
    qualityGrade: product.qualityGrade,
    harvestDate: product.harvestDate,
    availableUntil: product.availableUntil,
    location: product.location.trim(),
    description:
      product.description ||
      `Fresh ${product.name.trim().toLowerCase()} harvested on ${product.harvestDate} in ${product.location.trim()}.`,
    imageEmoji: product.imageEmoji || '🌱',
    imageUri: product.imageUri || '',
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
    return;
  }

  const listingRef = doc(db, LISTINGS_COLLECTION, listingId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(listingRef);
    if (!snap.exists()) {
      throw new Error('Listing not found.');
    }
    if (snap.data().farmerId !== farmerId) {
      throw new Error('You can only modify your own listings.');
    }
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
 * Does not mutate the farmer's listing directly; stock is decremented when the farmer accepts.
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
  const requestedQty = Number(quantityKg);
  if (!Number.isFinite(requestedQty) || requestedQty <= 0) {
    throw new Error('Order quantity must be greater than 0.');
  }

  if (!isFirebaseConfigured) {
    const listings = await readLocalArray(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
    const listing = listings.find((item) => item.id === listingId);
    if (!listing) throw new Error('Product listing not found.');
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
      verified: false,
    };
    await writeLocalArray(LOCAL_ORDERS_KEY, [newOrder, ...orders]);
    return newOrder;
  }

  const listingRef = doc(db, LISTINGS_COLLECTION, listingId);
  const orderRef = doc(collection(db, ORDERS_COLLECTION));

  const createdOrder = await runTransaction(db, async (tx) => {
    const listingSnap = await tx.get(listingRef);
    if (!listingSnap.exists()) {
      throw new Error('Product listing no longer exists.');
    }
    const listing = listingSnap.data();
    const availableQty = Number(listing.quantityKg) || 0;
    if (listing.status !== 'Available' || availableQty <= 0) {
      throw new Error('This produce listing is currently unavailable.');
    }
    if (requestedQty > availableQty) {
      throw new Error(
        `Only ${availableQty} kg available for ${listing.name}.`
      );
    }

    const totalLkr = requestedQty * Number(listing.pricePerKg);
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
      pricePerKg: Number(listing.pricePerKg),
      totalLkr,
      orderDate: getTodayDateString(),
      status: 'Pending',
      verified: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    tx.set(orderRef, orderPayload);
    return { id: orderRef.id, ...orderPayload };
  });

  return createdOrder;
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

    const listing = listings.find((l) => l.id === order.listingId);
    if (!listing || Number(listing.quantityKg) < Number(order.quantityKg)) {
      throw new Error('Insufficient stock remaining to accept this order.');
    }

    const nextQty = Number(listing.quantityKg) - Number(order.quantityKg);
    const nextListings = listings.map((l) =>
      l.id === listing.id
        ? { ...l, quantityKg: nextQty, status: nextQty === 0 ? 'Sold' : 'Available' }
        : l
    );
    const nextOrders = orders.map((o) =>
      o.id === orderId ? { ...o, status: 'Accepted', verified: false } : o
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
      status: nextQty === 0 ? 'Sold' : 'Available',
      updatedAt: serverTimestamp(),
    });
    tx.update(orderRef, {
      status: 'Accepted',
      verified: false,
      updatedAt: serverTimestamp(),
    });
  });
}

/**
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
    return;
  }

  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  await updateDoc(orderRef, {
    status: nextStatus,
    verified: isCompleted,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Updates tracking number and delivery service on an Accepted order (Farmer only).
 */
export async function updateOrderTracking(
  orderId,
  farmerId,
  { trackingNumber, deliveryService }
) {
  if (!orderId || !farmerId) {
    throw new Error('Order ID and farmer UID are required.');
  }
  const trimmedTracking = String(trackingNumber || '').trim();
  const trimmedService = String(deliveryService || '').trim();
  if (!trimmedTracking || !trimmedService) {
    throw new Error('Tracking number and delivery service are required.');
  }

  if (!isFirebaseConfigured) {
    const orders = await readLocalArray(LOCAL_ORDERS_KEY, []);
    const nextOrders = orders.map((o) => {
      if (o.id !== orderId) return o;
      if (o.farmerId !== farmerId) {
        throw new Error('Only the seller can update tracking details.');
      }
      return {
        ...o,
        trackingNumber: trimmedTracking,
        deliveryService: trimmedService,
      };
    });
    await writeLocalArray(LOCAL_ORDERS_KEY, nextOrders);
    return;
  }

  await updateDoc(doc(db, ORDERS_COLLECTION, orderId), {
    trackingNumber: trimmedTracking,
    deliveryService: trimmedService,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Submits a 1-5 star review about a seller after an order is Completed.
 */
export async function submitSellerReview({
  orderId,
  sellerId,
  buyerId,
  buyerName,
  productName = '',
  rating,
  comment = '',
}) {
  const numericRating = Number(rating);
  if (!orderId || !sellerId || !buyerId) {
    throw new Error('Order, seller, and buyer IDs are required.');
  }
  if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
    throw new Error('Please select a star rating between 1 and 5.');
  }

  const reviewRecord = {
    orderId,
    sellerId,
    buyerId,
    buyerName: buyerName || 'AgriRescue Buyer',
    productName,
    rating: numericRating,
    comment: String(comment || '').trim(),
    createdAtDate: getTodayDateString(),
  };

  if (!isFirebaseConfigured) {
    const reviews = await readLocalArray(LOCAL_REVIEWS_KEY, []);
    const newReview = { id: `rev-${Date.now()}`, ...reviewRecord };
    await writeLocalArray(LOCAL_REVIEWS_KEY, [newReview, ...reviews]);

    const orders = await readLocalArray(LOCAL_ORDERS_KEY, []);
    const nextOrders = orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            reviewed: true,
            reviewRating: numericRating,
            reviewComment: reviewRecord.comment,
          }
        : o
    );
    await writeLocalArray(LOCAL_ORDERS_KEY, nextOrders);
    return newReview;
  }

  const ref = await addDoc(collection(db, REVIEWS_COLLECTION), {
    ...reviewRecord,
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, ORDERS_COLLECTION, orderId), {
    reviewed: true,
    reviewRating: numericRating,
    reviewComment: reviewRecord.comment,
    updatedAt: serverTimestamp(),
  });
  return { id: ref.id, ...reviewRecord };
}

/**
 * Subscribes to all reviews across sellers (so buyers and sellers can view ratings).
 */
export function subscribeAllReviews(onUpdate) {
  if (!isFirebaseConfigured) {
    readLocalArray(LOCAL_REVIEWS_KEY, []).then(onUpdate);
    return () => {};
  }

  return onSnapshot(collection(db, REVIEWS_COLLECTION), (snapshot) => {
    onUpdate(mapSnapshotDocs(snapshot));
  });
}

/**
 * Subscribes to listings owned by a specific farmer UID.
 */
export function subscribeFarmerListings(farmerId, onUpdate) {
  if (!farmerId) {
    onUpdate([]);
    return () => {};
  }

  if (!isFirebaseConfigured) {
    readLocalArray(LOCAL_LISTINGS_KEY, SEED_LISTINGS).then((list) => {
      onUpdate(list.filter((item) => item.farmerId === farmerId));
    });
    return () => {};
  }

  const q = query(
    collection(db, LISTINGS_COLLECTION),
    where('farmerId', '==', farmerId)
  );
  return onSnapshot(q, (snapshot) => {
    onUpdate(mapSnapshotDocs(snapshot));
  });
}

/**
 * Subscribes to all available produce listings (`status == 'Available'` and `quantityKg > 0`).
 */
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
  }

  const q = query(
    collection(db, LISTINGS_COLLECTION),
    where('status', '==', 'Available')
  );
  return onSnapshot(q, (snapshot) => {
    const items = mapSnapshotDocs(snapshot).filter(
      (item) => Number(item.quantityKg) > 0
    );
    onUpdate(items);
  });
}

/**
 * Subscribes to orders belonging to a specific farmer UID.
 */
export function subscribeFarmerOrders(farmerId, onUpdate) {
  if (!farmerId) {
    onUpdate([]);
    return () => {};
  }

  if (!isFirebaseConfigured) {
    readLocalArray(LOCAL_ORDERS_KEY, []).then((orders) => {
      onUpdate(orders.filter((o) => o.farmerId === farmerId));
    });
    return () => {};
  }

  const q = query(
    collection(db, ORDERS_COLLECTION),
    where('farmerId', '==', farmerId)
  );
  return onSnapshot(q, (snapshot) => {
    onUpdate(mapSnapshotDocs(snapshot));
  });
}

/**
 * Subscribes to orders placed by a specific buyer UID.
 */
export function subscribeBuyerOrders(buyerId, onUpdate) {
  if (!buyerId) {
    onUpdate([]);
    return () => {};
  }

  if (!isFirebaseConfigured) {
    readLocalArray(LOCAL_ORDERS_KEY, []).then((orders) => {
      onUpdate(orders.filter((o) => o.buyerId === buyerId));
    });
    return () => {};
  }

  const q = query(
    collection(db, ORDERS_COLLECTION),
    where('buyerId', '==', buyerId)
  );
  return onSnapshot(q, (snapshot) => {
    onUpdate(mapSnapshotDocs(snapshot));
  });
}
