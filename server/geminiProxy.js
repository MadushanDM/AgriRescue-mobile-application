const http = require('node:http');

const PORT = Number(process.env.PORT || 8787);
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const SAFETY_DISCLAIMER =
  'Suggestions are informational only and do not determine food safety, exact shelf life, or actual buyer availability.';

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100000) {
        reject(new Error('Request payload too large.'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (_err) {
        reject(new Error('Invalid JSON request body.'));
      }
    });
    req.on('error', reject);
  });
}

function validateInput(body) {
  const produceName = String(body.produceName || '').trim();
  const availableQuantityKg = Number(body.availableQuantityKg);
  const qualityGrade = String(body.qualityGrade || '').trim();
  const location = String(body.location || '').trim();
  const availableUntil = String(body.availableUntil || '').trim();

  if (
    !produceName ||
    !Number.isFinite(availableQuantityKg) ||
    availableQuantityKg <= 0 ||
    !qualityGrade ||
    !location ||
    !availableUntil
  ) {
    return null;
  }

  return {
    produceName,
    availableQuantityKg,
    qualityGrade,
    location,
    availableUntil,
  };
}

function buildGeminiPrompt(input) {
  return [
    'You are an agricultural food-rescue assistant for AgriRescue in Sri Lanka.',
    'Generate practical food-rescue recommendations for the produce below.',
    'STRICT RULES:',
    '- Do NOT claim to determine food safety, edibility, or exact shelf life.',
    '- Do NOT claim actual buyer availability or that any buyer agreed to purchase.',
    '- Do NOT invent real business names.',
    'Respond ONLY as valid JSON with keys:',
    '  "potentialBuyerCategories": string[] (3-4 generic buyer types),',
    '  "foodProcessingIdeas": string[] (2-3 practical processing ideas),',
    '  "wasteReductionSuggestions": string[] (2-3 actionable waste reduction steps),',
    '  "explanation": string (concise explanation grounded in quantity, grade, location, and date).',
    '',
    `Produce name: ${input.produceName}`,
    `Available quantity: ${input.availableQuantityKg} kg`,
    `Quality grade: ${input.qualityGrade}`,
    `Location: ${input.location}`,
    `Available until date: ${input.availableUntil}`,
  ].join('\n');
}

async function callGeminiApi(input, apiKey) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: buildGeminiPrompt(input) }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const parsed = JSON.parse(text);

  return {
    source: 'gemini-server',
    produceName: input.produceName,
    potentialBuyerCategories: Array.isArray(parsed.potentialBuyerCategories)
      ? parsed.potentialBuyerCategories
      : [],
    foodProcessingIdeas: Array.isArray(parsed.foodProcessingIdeas)
      ? parsed.foodProcessingIdeas
      : [],
    wasteReductionSuggestions: Array.isArray(parsed.wasteReductionSuggestions)
      ? parsed.wasteReductionSuggestions
      : [],
    explanation: String(parsed.explanation || ''),
    disclaimer: SAFETY_DISCLAIMER,
  };
}

function buildChatPrompt({ message, role, itemsSummary }) {
  const isSeller = String(role || '').toLowerCase() === 'farmer';
  const roleContext = isSeller
    ? 'The user is a Farmer / Seller listing surplus produce in Sri Lanka (LKR pricing).'
    : 'The user is a Buyer browsing rescued farm produce in Sri Lanka (LKR pricing).';

  return [
    'You are the AgriRescue AI Assistant.',
    roleContext,
    'STRICT RULES:',
    '- Give concise, practical, helpful answers (2-4 sentences or short bullet points).',
    '- Do NOT claim to determine food safety, edibility, or exact shelf life.',
    '- Do NOT claim actual buyer availability or that any buyer has agreed to purchase.',
    '- Do NOT invent real business names.',
    itemsSummary ? `Current sample/active listings context: ${itemsSummary}` : '',
    `User message: ${message}`,
  ]
    .filter(Boolean)
    .join('\n');
}

async function callGeminiChat(chatInput, apiKey) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        { role: 'user', parts: [{ text: buildChatPrompt(chatInput) }] },
      ],
      generationConfig: {
        temperature: 0.5,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const replyText =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    'I could not generate a response right now.';

  return {
    source: 'gemini-server',
    reply: replyText.trim(),
    disclaimer: SAFETY_DISCLAIMER,
  };
}

function createServer() {
  return http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      sendJson(res, 204, {});
      return;
    }

    if (req.method === 'GET' && req.url === '/health') {
      sendJson(res, 200, {
        status: 'ok',
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      });
      return;
    }

    if (
      req.method === 'POST' &&
      req.url === '/api/food-rescue-recommendations'
    ) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        sendJson(res, 503, {
          error:
            'GEMINI_API_KEY is not configured on the server. Use client matching fallback.',
        });
        return;
      }

      try {
        const body = await readJsonBody(req);
        const input = validateInput(body);
        if (!input) {
          sendJson(res, 400, {
            error:
              'Missing or invalid fields: produceName, availableQuantityKg, qualityGrade, location, availableUntil.',
          });
          return;
        }

        const result = await callGeminiApi(input, apiKey);
        sendJson(res, 200, result);
      } catch (error) {
        sendJson(res, 502, {
          error: error.message || 'Failed to generate Gemini recommendations.',
        });
      }
      return;
    }

    if (req.method === 'POST' && req.url === '/api/chat') {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        sendJson(res, 503, {
          error:
            'GEMINI_API_KEY is not configured on the server. Use client chat fallback.',
        });
        return;
      }

      try {
        const body = await readJsonBody(req);
        const message = String(body.message || '').trim();
        const role = body.role === 'Farmer' ? 'Farmer' : 'Buyer';
        const itemsSummary = String(body.itemsSummary || '').trim();

        if (!message) {
          sendJson(res, 400, { error: 'Message is required.' });
          return;
        }

        const result = await callGeminiChat(
          { message, role, itemsSummary },
          apiKey
        );
        sendJson(res, 200, result);
      } catch (error) {
        sendJson(res, 502, {
          error: error.message || 'Failed to generate Gemini chat reply.',
        });
      }
      return;
    }

    sendJson(res, 404, { error: 'Not found' });
  });
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, () => {
    console.log(
      `AgriRescue Gemini proxy listening on http://localhost:${PORT}`
    );
  });
}

module.exports = {
  createServer,
  validateInput,
  buildGeminiPrompt,
  buildChatPrompt,
  SAFETY_DISCLAIMER,
};
