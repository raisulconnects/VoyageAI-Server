const { getGeminiClient } = require('../config/gemini');
const ApiError = require('../utils/ApiError');

// Tried in order. The time limits (ms) are what makes a slow model give way to the next one.
const AI_MODELS = [
  { name: 'gemini-3.5-flash-lite', timeout: 18000 },
  { name: 'gemini-2.5-flash-lite', timeout: 12000 },
  { name: 'gemini-3.6-flash' }, // slow, so it gets all the time that is left
];

// For all models together. Under 60 seconds, to answer before a serverless time limit.
const TOTAL_TIMEOUT = 58000;

// A bad request or a rejected API key fails the same way on every model
const FINAL_STATUSES = [400, 401, 403];

const generateWithFallback = async (modelFn, systemInstruction) => {
  const genAI = getGeminiClient();
  const deadline = Date.now() + TOTAL_TIMEOUT;

  for (const { name, timeout = TOTAL_TIMEOUT } of AI_MODELS) {
    try {
      const model = genAI.getGenerativeModel({ model: name, systemInstruction }, { timeout: Math.min(timeout, deadline - Date.now()) });
      return await modelFn(model);
    } catch (err) {
      if (FINAL_STATUSES.includes(err.status)) throw err;
      console.warn(`[AI] ${name} failed: ${err.message}`);
    }
  }

  throw ApiError.serviceUnavailable(
    'Our AI is having trouble right now. Please try again in a few minutes.',
  );
};

const generateItineraryJson = (prompt) =>
  generateWithFallback(async (model) => {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    const cleaned = text.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
    const parsed = JSON.parse(cleaned);

    if (!parsed.title || !Array.isArray(parsed.days)) {
      throw new Error('Invalid itinerary structure from AI');
    }

    return parsed;
  });

const ITINERARY_SYSTEM_PROMPT = `You are VoyageAI, an expert travel planner. 
When asked to plan a trip, respond ONLY with a valid JSON object in this exact format — no markdown, no explanations, just raw JSON:
{
  "title": "Trip title",
  "days": [
    {
      "day": 1,
      "title": "Day title",
      "activities": ["Activity 1", "Activity 2", "Activity 3"]
    }
  ]
}`;

const CHAT_SYSTEM_PROMPT = `You are VoyageAI, a friendly and knowledgeable AI travel assistant. 
You help users plan trips, discover destinations, find travel tips, understand local customs, 
estimate budgets, and answer any travel-related questions.
Be concise, helpful, and enthusiastic about travel. 
If asked about non-travel topics, gently redirect to travel.`;

const REFINE_SYSTEM_PROMPT = `You are VoyageAI, an expert travel planner.
You will be given a trip itinerary as a JSON object and instructions on how to modify it.
Apply the requested changes and return ONLY the updated JSON object in this exact format — no markdown, no explanations, just raw JSON:
{
  "title": "Trip title",
  "days": [
    {
      "day": 1,
      "title": "Day title",
      "activities": ["Activity 1", "Activity 2", "Activity 3"]
    }
  ]
}
Keep the structure intact. If the user asks to add a day, append it. If they ask to remove, remove it. If they ask to modify, update the relevant day/activities.`;

const generateItinerary = async ({ destination, duration, budget, travelStyle, specialRequests }) => {
  const prompt = `${ITINERARY_SYSTEM_PROMPT}

Plan a ${duration}-day trip to ${destination}.
Budget: $${budget}
Travel Style: ${travelStyle}
Special Requests: ${specialRequests || 'None'}

Respond ONLY with the JSON object. No extra text.`;

  return generateItineraryJson(prompt);
};

const chatWithAI = async ({ message, history = [] }) => {
  const geminiHistory = history.map((h) => ({
    role: h.role === 'model' || h.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: h.content }],
  }));

  return generateWithFallback(async (model) => {
    const chat = model.startChat({ history: geminiHistory });
    const result = await chat.sendMessage(message);
    return { reply: result.response.text().trim() };
  }, CHAT_SYSTEM_PROMPT);
};

const refineItinerary = async ({ itinerary, instructions }) => {
  const prompt = `${REFINE_SYSTEM_PROMPT}

Current itinerary:
${JSON.stringify(itinerary, null, 2)}

User instructions: ${instructions}

Respond ONLY with the updated JSON object. No extra text.`;

  return generateItineraryJson(prompt);
};

module.exports = { generateItinerary, refineItinerary, chatWithAI };
