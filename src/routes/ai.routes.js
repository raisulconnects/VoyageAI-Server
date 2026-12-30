const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const aiController = require('../controllers/ai.controller');
const { verifyToken } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(verifyToken);

// Every AI call costs money — 30 per 15 minutes per user
router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    keyGenerator: (req) => req.user.id,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: "You've used the AI a lot in the last 15 minutes. Please try again shortly." },
  })
);

// POST /api/ai/plan
router.post(
  '/plan',
  [
    body('destination').trim().notEmpty().withMessage('Destination is required'),
    body('duration').isInt({ min: 1, max: 30 }).withMessage('Duration must be between 1 and 30 days'),
    body('budget').isNumeric().withMessage('Budget must be a number'),
    body('travelStyle').trim().notEmpty().withMessage('Travel style is required'),
  ],
  validate,
  aiController.generatePlan
);

// POST /api/ai/refine
router.post(
  '/refine',
  [
    body('itinerary').isObject().withMessage('Itinerary must be an object'),
    body('instructions').trim().notEmpty().withMessage('Instructions are required'),
  ],
  validate,
  aiController.refinePlan
);

// POST /api/ai/chat
router.post(
  '/chat',
  [
    body('message').trim().notEmpty().withMessage('Message is required'),
    body('history').optional().isArray().withMessage('History must be an array'),
  ],
  validate,
  aiController.chat
);

module.exports = router;
