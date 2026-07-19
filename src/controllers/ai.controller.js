const aiService = require('../services/ai.service');
const { success } = require('../utils/ApiResponse');

const generatePlan = async (req, res, next) => {
  try {
    const { destination, duration, budget, travelStyle, specialRequests } = req.body;
    const itinerary = await aiService.generateItinerary({
      destination,
      duration,
      budget,
      travelStyle,
      specialRequests,
    });
    return success(res, itinerary, 'Itinerary generated successfully');
  } catch (err) {
    next(err);
  }
};

const chat = async (req, res, next) => {
  try {
    const { message, history } = req.body;
    const result = await aiService.chatWithAI({ message, history });
    return success(res, result);
  } catch (err) {
    next(err);
  }
};

const refinePlan = async (req, res, next) => {
  try {
    const { itinerary, instructions } = req.body;
    const refined = await aiService.refineItinerary({ itinerary, instructions });
    return success(res, refined, 'Itinerary refined successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { generatePlan, refinePlan, chat };
