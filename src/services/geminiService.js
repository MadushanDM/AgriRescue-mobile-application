import {
  matchProductToBuyers,
  SAMPLE_BUYER_PROFILES,
} from '../utils/matchingAlgorithm';
<<<<<<< HEAD
=======
import { auth } from './firebase';

/**
 * Builds request headers for the Gemini proxy. The signed-in user's Firebase ID
 * token is attached so the proxy can reject anonymous callers. The token is
 * never sent over plain http:// outside development builds.
 */
async function getProxyHeaders(url) {
  const headers = { 'Content-Type': 'application/json' };
  const isSecure = /^https:\/\//i.test(url);
  const allowCleartext = typeof __DEV__ !== 'undefined' && __DEV__ === true;
  try {
    const currentUser = auth?.currentUser;
    if (currentUser && (isSecure || allowCleartext)) {
      headers.Authorization = `Bearer ${await currentUser.getIdToken()}`;
    }
  } catch (_err) {
    // Continue without a token; the proxy decides whether that is allowed.
  }
  return headers;
}
>>>>>>> teammate/main

export const SAFETY_DISCLAIMER =
  'Suggestions are informational only and do not determine food safety, exact shelf life, or actual buyer availability.';

const PROCESSING_IDEAS_BY_CATEGORY = {
  Vegetables: [
    'Pre-chopped soup, curry, or stir-fry prep packs for busy kitchens',
    'Sun-dried vegetable flakes, pickles, or savory chutneys',
    'Blanched and frozen meal-prep portions',
  ],
  Fruits: [
    'Fresh fruit purees, smoothies, or cold-pressed juice blends',
    'Small-batch fruit jams, chutneys, or dehydrated fruit slices',
    'Mixed fruit salad packs for local retail',
  ],
  Grains: [
    'Milled specialty flour or porridge blends',
    'Pre-measured 1 kg and 2 kg household pantry packs',
  ],
  Herbs: [
    'Air-dried culinary herb jars or infused cooking oils',
    'Fresh herb pesto or seasoning paste batches',
  ],
  Spices: [
    'Ground spice blends or whole-spice value packs',
    'Aromatic curry paste bases for local kitchens',
  ],
};

function inferCategory(produceName, providedCategory) {
  if (providedCategory) return providedCategory;
  const lower = String(produceName || '').toLowerCase();
  if (/(banana|mango|papaya|pineapple|apple|orange|fruit)/.test(lower)) {
    return 'Fruits';
  }
  if (/(rice|nadu|grain|lentil|millet|corn)/.test(lower)) {
    return 'Grains';
  }
  if (/(mint|coriander|basil|curry leaf|herb)/.test(lower)) {
    return 'Herbs';
  }
  if (/(pepper|cinnamon|turmeric|spice|chili)/.test(lower)) {
    return 'Spices';
  }
  return 'Vegetables';
}

/**
 * Generates food rescue recommendations locally using the JavaScript matching algorithm
 * when the server-side Gemini proxy is unavailable or unconfigured.
 */
export function buildMatchingFallbackRecommendation(input) {
  const produceName = String(input.produceName || 'Produce').trim();
  const availableQuantityKg = Number(input.availableQuantityKg) || 1;
  const qualityGrade = String(input.qualityGrade || 'Standard').trim();
  const location = String(input.location || 'Local').trim();
  const availableUntil = String(input.availableUntil || '').trim();
  const category = inferCategory(produceName, input.category);

  const syntheticProduct = {
    id: input.id || 'fallback-item',
    name: produceName,
    category,
    quantityKg: availableQuantityKg,
    pricePerKg: Number(input.pricePerKg) || 300,
    qualityGrade,
    availableUntil,
    location,
    status: 'Available',
  };

  const matches = matchProductToBuyers(
    syntheticProduct,
    SAMPLE_BUYER_PROFILES,
    { limit: 3 }
  );

  const potentialBuyerCategories =
    matches.length > 0
      ? Array.from(new Set(matches.map((m) => m.buyerCategory)))
      : ['Local Markets', 'Restaurants & Cafes', 'Households'];

  const foodProcessingIdeas =
    PROCESSING_IDEAS_BY_CATEGORY[category] ||
    PROCESSING_IDEAS_BY_CATEGORY.Vegetables;

  const isSurplus = qualityGrade.toLowerCase() === 'surplus rescue';
  const wasteReductionSuggestions = [
    isSurplus
      ? `Prioritize rapid pickup near ${location} before ${availableUntil || 'the listed date'}.`
      : `Offer flexible pack sizes from the ${availableQuantityKg} kg batch in ${location}.`,
    'Split large harvests into smaller household or vendor-ready bundles to widen demand.',
    'Highlight harvest freshness and pickup window clearly in the listing description.',
  ];

  const topMatch = matches[0];
  const explanation = topMatch
    ? `Matched using local AgriRescue preferences (top sample profile score: ${topMatch.score}/100 for ${topMatch.buyerCategory} in ${topMatch.buyerLocation}). ${topMatch.reasons.slice(0, 2).join(' ')}`
    : `Generated using local AgriRescue category and quantity rules for ${availableQuantityKg} kg of ${produceName} (${qualityGrade}) in ${location}.`;

  return {
    source: 'matching-fallback',
    produceName,
    urgencyLevel: topMatch?.urgencyLevel || (isSurplus ? 'High' : 'Standard'),
    potentialBuyerCategories,
    foodProcessingIdeas,
    wasteReductionSuggestions,
    explanation,
    disclaimer: SAFETY_DISCLAIMER,
  };
}

/**
 * Fetches AI Food Rescue Recommendations from the secure server-side Gemini proxy,
 * automatically falling back to the JavaScript matching algorithm if unavailable.
 */
export async function getFoodRescueRecommendations(input) {
  const proxyUrl = (process.env.EXPO_PUBLIC_GEMINI_PROXY_URL || '').trim();
  if (!proxyUrl || proxyUrl.startsWith('your_')) {
    return buildMatchingFallbackRecommendation(input);
  }

  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller
    ? setTimeout(() => controller.abort(), 6000)
    : null;

  try {
    const response = await fetch(proxyUrl, {
      method: 'POST',
<<<<<<< HEAD
      headers: { 'Content-Type': 'application/json' },
=======
      headers: await getProxyHeaders(proxyUrl),
>>>>>>> teammate/main
      signal: controller ? controller.signal : undefined,
      body: JSON.stringify({
        produceName: input.produceName,
        availableQuantityKg: Number(input.availableQuantityKg),
        qualityGrade: input.qualityGrade,
        location: input.location,
        availableUntil: input.availableUntil,
      }),
    });

    if (!response.ok) {
      return buildMatchingFallbackRecommendation(input);
    }

    const data = await response.json();
    return {
      source: data.source || 'gemini-server',
      produceName: data.produceName || input.produceName,
      urgencyLevel:
        String(input.qualityGrade || '').toLowerCase() === 'surplus rescue'
          ? 'High'
          : 'Medium',
      potentialBuyerCategories: Array.isArray(data.potentialBuyerCategories)
        ? data.potentialBuyerCategories
        : [],
      foodProcessingIdeas: Array.isArray(data.foodProcessingIdeas)
        ? data.foodProcessingIdeas
        : [],
      wasteReductionSuggestions: Array.isArray(data.wasteReductionSuggestions)
        ? data.wasteReductionSuggestions
        : [],
      explanation: String(data.explanation || ''),
      disclaimer: data.disclaimer || SAFETY_DISCLAIMER,
    };
  } catch (_error) {
    return buildMatchingFallbackRecommendation(input);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

function getChatEndpoint() {
  const explicit = (process.env.EXPO_PUBLIC_GEMINI_CHAT_URL || '').trim();
  if (explicit && !explicit.startsWith('your_')) {
    return explicit;
  }
  const recUrl = (process.env.EXPO_PUBLIC_GEMINI_PROXY_URL || '').trim();
  if (!recUrl || recUrl.startsWith('your_')) {
    return '';
  }
  if (recUrl.includes('/api/food-rescue-recommendations')) {
    return recUrl.replace('/api/food-rescue-recommendations', '/api/chat');
  }
  return `${recUrl.replace(/\/$/, '')}/api/chat`;
}

function summarizeItemsForPrompt(items = []) {
  if (!items || items.length === 0) return '';
  return items
    .slice(0, 5)
    .map(
      (i) =>
        `${i.name} (${i.quantityKg} kg, LKR ${i.pricePerKg}/kg, ${i.location}, ${i.qualityGrade || 'Standard'})`
    )
    .join('; ');
}

/**
 * Generates a role-aware local assistant reply when the Gemini server proxy is unavailable.
 */
export function buildChatbotFallbackReply({ message, role = 'Buyer', items = [] }) {
  const lower = String(message || '').toLowerCase();
  const isFarmer = role === 'Farmer';
  const availableItems = (items || []).filter(
    (item) => item.status !== 'Sold' && Number(item.quantityKg) > 0
  );

  if (isFarmer) {
    if (/(match|buyer|who|sell)/.test(lower) && availableItems.length > 0) {
      const topItem = availableItems[0];
      const matches = matchProductToBuyers(topItem, SAMPLE_BUYER_PROFILES, {
        limit: 2,
      });
      const categories =
        matches.length > 0
          ? matches.map((m) => `${m.buyerCategory} (${m.buyerLocation})`).join(', ')
          : 'Local Markets, Restaurants & Cafes';
      return {
        source: 'local-assistant',
        reply: `For your ${topItem.name} (${topItem.quantityKg} kg in ${topItem.location}), potential buyer categories include ${categories}. Consider highlighting the harvest date and offering flexible pack sizes. Note: these are sample profile suggestions, not confirmed buyers.`,
        disclaimer: SAFETY_DISCLAIMER,
      };
    }

    if (/(price|lkr|discount|cost)/.test(lower)) {
      return {
        source: 'local-assistant',
        reply:
          'For surplus produce, farmers often list 10–20% below standard retail per kg in LKR to encourage quick local pickup, or bundle larger quantities for kitchens and markets. Always set a price that covers your harvest and transport costs.',
        disclaimer: SAFETY_DISCLAIMER,
      };
    }

    if (/(idea|process|waste|rescue|listing)/.test(lower)) {
      const summary =
        availableItems.length > 0
          ? `You currently have ${availableItems.length} active listing(s): ${availableItems.slice(0, 3).map((i) => i.name).join(', ')}. `
          : '';
      return {
        source: 'local-assistant',
        reply: `${summary}To reduce waste, tag short-window produce as "Surplus Rescue", list clear pickup locations, and consider processing ideas like purees, dried packs, or pre-cut kitchen bundles.`,
        disclaimer: SAFETY_DISCLAIMER,
      };
    }

    return {
      source: 'local-assistant',
      reply:
        'As a Seller/Farmer assistant, I can help you with LKR pricing tips, surplus bundling, food-processing ideas, and matching your listings with potential buyer categories. Ask me about any of your crops!',
      disclaimer: SAFETY_DISCLAIMER,
    };
  }

  // Buyer fallback responses
  if (/(available|what|find|produce|buy|fresh)/.test(lower)) {
    if (availableItems.length > 0) {
      const listPreview = availableItems
        .slice(0, 3)
        .map(
          (i) =>
            `${i.name} (LKR ${i.pricePerKg}/kg, ${i.quantityKg} kg in ${i.location})`
        )
        .join('; ');
      return {
        source: 'local-assistant',
        reply: `Currently listed produce includes: ${listPreview}. You can filter by category or location in the Marketplace and tap any item to place an order request.`,
        disclaimer: SAFETY_DISCLAIMER,
      };
    }
    return {
      source: 'local-assistant',
      reply:
        'Open the Marketplace tab to search by crop name, category, or farmer location. Only listings with available stock can be ordered.',
      disclaimer: SAFETY_DISCLAIMER,
    };
  }

  if (/(meal|cook|recipe|process|idea)/.test(lower)) {
    return {
      source: 'local-assistant',
      reply:
        'Rescued vegetables work great in curries, soups, stir-fries, pickles, or freezer meal-prep packs, while ripe fruits are ideal for smoothies, purees, and jams. Always inspect produce upon pickup.',
      disclaimer: SAFETY_DISCLAIMER,
    };
  }

  if (/(order|pickup|status|cancel|how)/.test(lower)) {
    return {
      source: 'local-assistant',
      reply:
        'When you tap "Place Order", a Pending order request is sent to the farmer. Once the farmer accepts it, stock is reserved and you can mark the order Received in My Orders after pickup.',
      disclaimer: SAFETY_DISCLAIMER,
    };
  }

  return {
    source: 'local-assistant',
    reply:
      'As your Buyer assistant, I can help you find available produce, suggest meal/processing ideas for rescued food, and explain how order requests and pickups work.',
    disclaimer: SAFETY_DISCLAIMER,
  };
}

/**
 * Sends a chat message to the secure server-side Gemini /api/chat endpoint,
 * automatically falling back to local role-aware assistant replies if unavailable.
 */
export async function sendChatbotMessage({ message, role = 'Buyer', items = [] }) {
  const trimmed = String(message || '').trim();
  if (!trimmed) {
    throw new Error('Please enter a message.');
  }

  const chatUrl = getChatEndpoint();
  if (!chatUrl) {
    return buildChatbotFallbackReply({ message: trimmed, role, items });
  }

  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller
    ? setTimeout(() => controller.abort(), 8000)
    : null;

  try {
    const response = await fetch(chatUrl, {
      method: 'POST',
<<<<<<< HEAD
      headers: { 'Content-Type': 'application/json' },
=======
      headers: await getProxyHeaders(chatUrl),
>>>>>>> teammate/main
      signal: controller ? controller.signal : undefined,
      body: JSON.stringify({
        message: trimmed,
        role,
        itemsSummary: summarizeItemsForPrompt(items),
      }),
    });

    if (!response.ok) {
      return buildChatbotFallbackReply({ message: trimmed, role, items });
    }

    const data = await response.json();
    return {
      source: data.source || 'gemini-server',
      reply: String(data.reply || ''),
      disclaimer: data.disclaimer || SAFETY_DISCLAIMER,
    };
  } catch (_err) {
    return buildChatbotFallbackReply({ message: trimmed, role, items });
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}
