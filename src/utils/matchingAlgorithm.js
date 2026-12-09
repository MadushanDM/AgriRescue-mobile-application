/**
 * Smart buyer matching algorithm for AgriRescue.
 * Matches available farm produce listings against potential buyer profiles
 * using category, quantity, location, price preferences, and urgency.
 *
 * Note: Matches represent potential suitability only—never confirmed purchase agreements.
 */

const REGIONAL_PROXIMITY = {
  kandy: ['nuwara eliya', 'dambulla', 'matale', 'kurunegala'],
  'nuwara eliya': ['kandy', 'badulla', 'dambulla'],
  dambulla: ['kandy', 'matale', 'anuradhapura', 'nuwara eliya'],
  colombo: ['gampaha', 'kalutara', 'negombo'],
};

const MATCH_DISCLAIMER =
  'Suggested match only (sample profile). Buyer has not agreed to purchase.';

/**
 * Clearly labelled sample buyer profiles for local testing until connected to live buyer accounts.
 */
export const SAMPLE_BUYER_PROFILES = [
  {
    id: 'sample-buyer-1',
    label: 'Sample Restaurant Buyer Profile (Kandy)',
    buyerCategory: 'Restaurants & Cafes',
    preferredCategories: ['Vegetables', 'Herbs', 'Spices'],
    minQuantityKg: 5,
    maxQuantityKg: 50,
    location: 'Kandy',
    maxPricePerKgLkr: 360,
    acceptsSurplusUrgent: true,
    isSampleProfile: true,
  },
  {
    id: 'sample-buyer-2',
    label: 'Sample Local Market Buyer Profile (Dambulla)',
    buyerCategory: 'Local Markets',
    preferredCategories: ['Vegetables', 'Fruits', 'Grains'],
    minQuantityKg: 20,
    maxQuantityKg: 150,
    location: 'Dambulla',
    maxPricePerKgLkr: 350,
    acceptsSurplusUrgent: true,
    isSampleProfile: true,
  },
  {
    id: 'sample-buyer-3',
    label: 'Sample Juice & Smoothie Bar Profile (Colombo)',
    buyerCategory: 'Juice & Smoothie Bars',
    preferredCategories: ['Fruits'],
    minQuantityKg: 10,
    maxQuantityKg: 60,
    location: 'Colombo',
    maxPricePerKgLkr: 300,
    acceptsSurplusUrgent: true,
    isSampleProfile: true,
  },
  {
    id: 'sample-buyer-4',
    label: 'Sample Household Group Profile (Nuwara Eliya)',
    buyerCategory: 'Households',
    preferredCategories: ['Vegetables', 'Fruits'],
    minQuantityKg: 2,
    maxQuantityKg: 20,
    location: 'Nuwara Eliya',
    maxPricePerKgLkr: 340,
    acceptsSurplusUrgent: true,
    isSampleProfile: true,
  },
  {
    id: 'sample-buyer-5',
    label: 'Sample Grain Wholesaler Profile (Colombo)',
    buyerCategory: 'Wholesalers',
    preferredCategories: ['Grains', 'Spices'],
    minQuantityKg: 30,
    maxQuantityKg: 300,
    location: 'Colombo',
    maxPricePerKgLkr: 240,
    acceptsSurplusUrgent: false,
    isSampleProfile: true,
  },
];

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function getDaysRemaining(availableUntil, referenceDate) {
  if (!availableUntil) return null;
  const target = new Date(`${availableUntil}T23:59:59`);
  if (Number.isNaN(target.getTime())) return null;
  const ref = referenceDate ? new Date(referenceDate) : new Date();
  const diffMs = target.getTime() - ref.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function isProductAvailable(product) {
  if (!product) return false;
  return product.status !== 'Sold' && Number(product.quantityKg) > 0;
}

function scoreCategory(product, buyer) {
  const prodCat = normalizeText(product.category);
  const preferred = (buyer.preferredCategories || []).map(normalizeText);
  if (prodCat && preferred.includes(prodCat)) {
    return {
      score: 30,
      reason: `Category "${product.category}" matches buyer's preferred categories.`,
    };
  }
  return {
    score: 0,
    reason: `Category "${product.category || 'Unknown'}" is outside buyer's preferred categories.`,
  };
}

function scoreQuantity(product, buyer) {
  const qty = Number(product.quantityKg) || 0;
  const minQty = Number(buyer.minQuantityKg) || 0;
  const maxQty = Number(buyer.maxQuantityKg) || Infinity;

  if (qty <= 0) {
    return { score: 0, reason: 'No available quantity remaining.' };
  }
  if (qty >= minQty && qty <= maxQty) {
    return {
      score: 20,
      reason: `Available ${qty} kg fits buyer quantity range (${minQty}–${maxQty} kg).`,
    };
  }
  if (qty > maxQty) {
    return {
      score: 14,
      reason: `Available ${qty} kg exceeds buyer max (${maxQty} kg); partial order possible.`,
    };
  }
  return {
    score: 6,
    reason: `Available ${qty} kg is below buyer's typical ${minQty} kg minimum.`,
  };
}

function scoreLocation(product, buyer) {
  const prodLoc = normalizeText(product.location);
  const buyerLoc = normalizeText(buyer.location);

  if (!prodLoc || !buyerLoc) {
    return { score: 5, reason: 'Location data incomplete for distance estimate.' };
  }
  if (prodLoc === buyerLoc) {
    return {
      score: 20,
      reason: `Same location (${product.location}) minimizes transit time and spoilage.`,
    };
  }
  const nearby = REGIONAL_PROXIMITY[prodLoc] || [];
  if (nearby.includes(buyerLoc)) {
    return {
      score: 12,
      reason: `Nearby region (${product.location} to ${buyer.location}) supports regional pickup.`,
    };
  }
  return {
    score: 4,
    reason: `Different region (${product.location} to ${buyer.location}) requires longer transport.`,
  };
}

function scorePrice(product, buyer) {
  const price = Number(product.pricePerKg);
  const maxPrice = Number(buyer.maxPricePerKgLkr);

  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(maxPrice) || maxPrice <= 0) {
    return { score: 0, reason: 'Price preference could not be compared.' };
  }
  if (price <= maxPrice * 0.85) {
    return {
      score: 15,
      reason: `LKR ${price}/kg is well within buyer's LKR ${maxPrice}/kg target.`,
    };
  }
  if (price <= maxPrice) {
    return {
      score: 11,
      reason: `LKR ${price}/kg is within buyer's LKR ${maxPrice}/kg budget.`,
    };
  }
  if (price <= maxPrice * 1.15) {
    return {
      score: 4,
      reason: `LKR ${price}/kg is slightly above buyer's LKR ${maxPrice}/kg preference.`,
    };
  }
  return {
    score: 0,
    reason: `LKR ${price}/kg exceeds buyer's LKR ${maxPrice}/kg limit.`,
  };
}

function scoreUrgency(product, buyer, referenceDate) {
  const daysLeft = getDaysRemaining(product.availableUntil, referenceDate);
  const isSurplusGrade = normalizeText(product.qualityGrade) === 'surplus rescue';
  const isHighUrgency =
    isSurplusGrade || (daysLeft !== null && daysLeft <= 2);
  const isMediumUrgency =
    !isHighUrgency && daysLeft !== null && daysLeft <= 5;

  const urgencyLevel = isHighUrgency
    ? 'High'
    : isMediumUrgency
      ? 'Medium'
      : 'Standard';

  const windowNote =
    daysLeft === null
      ? 'availability window unspecified'
      : daysLeft <= 0
        ? 'expires today'
        : `${daysLeft} day(s) remaining`;

  if (urgencyLevel === 'High') {
    if (buyer.acceptsSurplusUrgent) {
      return {
        score: 15,
        urgencyLevel,
        reason: `High urgency (${windowNote}); buyer profile prioritizes rapid surplus rescue.`,
      };
    }
    return {
      score: 6,
      urgencyLevel,
      reason: `High urgency (${windowNote}), though buyer profile prefers standard shelf-life.`,
    };
  }

  if (urgencyLevel === 'Medium') {
    return {
      score: 10,
      urgencyLevel,
      reason: `Medium urgency (${windowNote}).`,
    };
  }

  return {
    score: 8,
    urgencyLevel,
    reason: `Standard availability (${windowNote}).`,
  };
}

/**
 * Evaluates a single product against a single buyer profile (0-100 score).
 */
export function evaluateProductBuyerMatch(product, buyer, options = {}) {
  const { referenceDate } = options;

  if (!isProductAvailable(product)) {
    return {
      buyerId: buyer.id,
      buyerLabel: buyer.label,
      buyerCategory: buyer.buyerCategory,
      buyerLocation: buyer.location,
      isSampleProfile: Boolean(buyer.isSampleProfile),
      score: 0,
      maxScore: 100,
      urgencyLevel: 'Unavailable',
      breakdown: {
        category: 0,
        quantity: 0,
        location: 0,
        price: 0,
        urgency: 0,
      },
      reasons: ['Listing is currently sold out or unavailable.'],
      disclaimer: MATCH_DISCLAIMER,
    };
  }

  const categoryRes = scoreCategory(product, buyer);
  const quantityRes = scoreQuantity(product, buyer);
  const locationRes = scoreLocation(product, buyer);
  const priceRes = scorePrice(product, buyer);
  const urgencyRes = scoreUrgency(product, buyer, referenceDate);

  const totalScore =
    categoryRes.score +
    quantityRes.score +
    locationRes.score +
    priceRes.score +
    urgencyRes.score;

  return {
    buyerId: buyer.id,
    buyerLabel: buyer.label,
    buyerCategory: buyer.buyerCategory,
    buyerLocation: buyer.location,
    isSampleProfile: Boolean(buyer.isSampleProfile),
    score: totalScore,
    maxScore: 100,
    urgencyLevel: urgencyRes.urgencyLevel,
    breakdown: {
      category: categoryRes.score,
      quantity: quantityRes.score,
      location: locationRes.score,
      price: priceRes.score,
      urgency: urgencyRes.score,
    },
    reasons: [
      categoryRes.reason,
      quantityRes.reason,
      locationRes.reason,
      priceRes.reason,
      urgencyRes.reason,
    ],
    disclaimer: MATCH_DISCLAIMER,
  };
}

/**
 * Matches a produce listing with potential buyer profiles and returns ranked matches.
 */
export function matchProductToBuyers(
  product,
  buyerProfiles = SAMPLE_BUYER_PROFILES,
  options = {}
) {
  const {
    minScore = 1,
    limit = buyerProfiles.length,
    includeUnavailable = false,
    referenceDate,
  } = options;

  if (!includeUnavailable && !isProductAvailable(product)) {
    return [];
  }

  const evaluated = buyerProfiles
    .map((buyer) =>
      evaluateProductBuyerMatch(product, buyer, { referenceDate })
    )
    .filter((match) => match.score >= minScore);

  evaluated.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.breakdown.category !== a.breakdown.category) {
      return b.breakdown.category - a.breakdown.category;
    }
    return b.breakdown.location - a.breakdown.location;
  });

  return evaluated.slice(0, limit);
}

/**
 * Ranks potential buyer matches for an array of produce listings.
 */
export function matchProductsToBuyers(
  products = [],
  buyerProfiles = SAMPLE_BUYER_PROFILES,
  options = {}
) {
  return products.map((product) => ({
    productId: product.id,
    productName: product.name,
    available: isProductAvailable(product),
    matches: matchProductToBuyers(product, buyerProfiles, options),
  }));
}

export default {
  SAMPLE_BUYER_PROFILES,
  isProductAvailable,
  evaluateProductBuyerMatch,
  matchProductToBuyers,
  matchProductsToBuyers,
};
