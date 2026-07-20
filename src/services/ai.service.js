const { getGeminiClient } = require('../config/gemini');
const ApiError = require('../utils/ApiError');

const AI_MODELS = [
  'gemini-3.5-flash',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
];

const isOverloadError = (err) => {
  const msg = err.message || '';
  return msg.includes('429') || msg.includes('503') || msg.includes('Resource has been exhausted');
};

const generateWithFallback = async (modelFn) => {
  const genAI = getGeminiClient();

  for (const modelName of AI_MODELS) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      return await modelFn(model);
    } catch (err) {
      lastError = err;
      if (!isOverloadError(err)) throw err;
      console.warn(`Model ${modelName} unavailable, trying next...`);
    }
  }

  throw ApiError.serviceUnavailable(
    'All AI models are currently at capacity. Please try again in a few minutes.',
  );
};

const generateWithFallbackChat = async (modelFn) => {
  const genAI = getGeminiClient();

  for (const modelName of AI_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: CHAT_SYSTEM_PROMPT,
      });
      return await modelFn(model);
    } catch (err) {
      lastError = err;
      if (!isOverloadError(err)) throw err;
      console.warn(`Model ${modelName} unavailable, trying next...`);
    }
  }

  throw ApiError.serviceUnavailable(
    'All AI models are currently at capacity. Please try again in a few minutes.',
  );
};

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

  return generateWithFallback(async (model) => {
    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();

      const cleaned = text.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
      const parsed = JSON.parse(cleaned);

      if (!parsed.title || !Array.isArray(parsed.days)) {
        throw new Error('Invalid itinerary structure from AI');
      }

      return parsed;
    } catch (err) {
      if (err instanceof SyntaxError) {
        throw ApiError.internal('AI returned an unexpected response format. Please try again.');
      }
      throw err;
    }
  });
};

const chatWithAI = async ({ message, history = [] }) => {
  const geminiHistory = history.map((h) => ({
    role: h.role === 'model' || h.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: h.content }],
  }));

  return generateWithFallbackChat(async (model) => {
    try {
      const chat = model.startChat({ history: geminiHistory });
      const result = await chat.sendMessage(message);
      const reply = result.response.text().trim();
      return { reply };
    } catch (err) {
      throw err;
    }
  });
};

const refineItinerary = async ({ itinerary, instructions }) => {
  const prompt = `${REFINE_SYSTEM_PROMPT}

Current itinerary:
${JSON.stringify(itinerary, null, 2)}

User instructions: ${instructions}

Respond ONLY with the updated JSON object. No extra text.`;

  return generateWithFallback(async (model) => {
    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();

      const cleaned = text.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
      const parsed = JSON.parse(cleaned);

      if (!parsed.title || !Array.isArray(parsed.days)) {
        throw new Error('Invalid itinerary structure from AI');
      }

      return parsed;
    } catch (err) {
      if (err instanceof SyntaxError) {
        throw ApiError.internal('AI returned an unexpected response format. Please try again.');
      }
      throw err;
    }
  });
};

module.exports = { generateItinerary, refineItinerary, chatWithAI };
