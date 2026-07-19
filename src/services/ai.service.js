const { getGeminiClient } = require('../config/gemini');
const ApiError = require('../utils/ApiError');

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

/**
 * Generate a full trip itinerary using Gemini.
 */
const generateItinerary = async ({ destination, duration, budget, travelStyle, specialRequests }) => {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });

  const prompt = `${ITINERARY_SYSTEM_PROMPT}

Plan a ${duration}-day trip to ${destination}.
Budget: $${budget}
Travel Style: ${travelStyle}
Special Requests: ${specialRequests || 'None'}

Respond ONLY with the JSON object. No extra text.`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Strip markdown code fences if Gemini wraps in them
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
    throw ApiError.internal(`AI service error: ${err.message}`);
  }
};

/**
 * Multi-turn travel chat using Gemini.
 * history: Array of { role: 'user' | 'model', content: string }
 */
const chatWithAI = async ({ message, history = [] }) => {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({
    model: 'gemini-3.5-flash',
    systemInstruction: CHAT_SYSTEM_PROMPT,
  });

  // Build Gemini history format
  const geminiHistory = history.map((h) => ({
    role: h.role === 'model' || h.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: h.content }],
  }));

  const chat = model.startChat({ history: geminiHistory });

  try {
    const result = await chat.sendMessage(message);
    const reply = result.response.text().trim();
    return { reply };
  } catch (err) {
    throw ApiError.internal(`AI chat error: ${err.message}`);
  }
};

/**
 * Refine an existing itinerary based on user instructions.
 * itinerary: The current itinerary JSON object
 * instructions: User's modification request
 */
const refineItinerary = async ({ itinerary, instructions }) => {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });

  const prompt = `${REFINE_SYSTEM_PROMPT}

Current itinerary:
${JSON.stringify(itinerary, null, 2)}

User instructions: ${instructions}

Respond ONLY with the updated JSON object. No extra text.`;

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
    throw ApiError.internal(`AI service error: ${err.message}`);
  }
};

module.exports = { generateItinerary, refineItinerary, chatWithAI };
