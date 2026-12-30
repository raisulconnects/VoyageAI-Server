const ApiError = require('../utils/ApiError');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || [];

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => e.message);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
  }

  // Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource ID';
  }

  // Database connection lost after startup
  if (/^Mongo(ose)?(ServerSelection|Network|NetworkTimeout|NotConnected)Error$/.test(err.name)) {
    statusCode = 503;
    message = "We can't reach the database right now. Please try again in a moment.";
  }

  // Don't leak internal errors in production
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal server error';
  }

  // Production logs server faults only. Never log req.body: it can hold passwords.
  if (statusCode >= 500 || process.env.NODE_ENV !== 'production') {
    console.error(`[ERROR] ${req.method} ${req.path} ${err.stack}`);
  }

  return res.status(statusCode).json({
    success: false,
    error: message,
    ...(details.length > 0 && { details }),
  });
};

module.exports = errorHandler;
