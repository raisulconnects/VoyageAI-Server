const rateLimit = require('express-rate-limit');

// Profile updates reveal whether an email is taken, so they are limited to 20 per 15 minutes per user.
// Shared by both profile routes. Must come after verifyToken.
module.exports = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyGenerator: (req) => req.user.id,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many profile updates. Please try again in 15 minutes.' },
});
