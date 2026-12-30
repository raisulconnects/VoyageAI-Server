require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');

const connectDB = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');
const ApiError = require('./src/utils/ApiError');

// Routes
const authRoutes = require('./src/routes/auth.routes');
const tripRoutes = require('./src/routes/trip.routes');
const destinationRoutes = require('./src/routes/destination.routes');
const dashboardRoutes = require('./src/routes/dashboard.routes');
const userRoutes = require('./src/routes/user.routes');
const aiRoutes = require('./src/routes/ai.routes');

const app = express();

// Vercel's proxy passes on the visitor's address. Without this, visitors share one rate limit.
// Only behind a proxy: elsewhere a made-up header would dodge the limits. Other hosts can set TRUST_PROXY=1.
if (process.env.VERCEL || process.env.TRUST_PROXY) app.set('trust proxy', 1);

// ─── Security Middleware ─────────────────────────────────────────────────────
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Global rate limiter — 600 requests per 15 minutes. Login, register and AI routes have their own, stricter limits.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  skip: (req) => req.path === '/api/health',
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests. Please try again later.' },
});
app.use(limiter);

// ─── Body Parsing ────────────────────────────────────────────────────────────
app.use(cookieParser());
// JSON only. Accepting HTML form posts would let other websites act as a signed-in visitor.
app.use(express.json({ limit: '100kb' }));

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'VoyageAI API is running', timestamp: new Date().toISOString() });
});

// Everything below needs the database, except signing out
app.use('/api', async (req, res, next) => {
  if (req.path === '/auth/logout') return next();
  try {
    await connectDB();
    next();
  } catch {
    next(ApiError.serviceUnavailable("We can't reach the database right now. Please try again in a moment."));
  }
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ai', aiRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route ${req.originalUrl} not found` });
});

// ─── Global Error Handler ────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Database Connection ─────────────────────────────────────────────────────
// A failure is logged in connectDB, and the next request tries again
connectDB().catch(() => {});

// ─── Start Server (local only; Vercel uses module.exports) ──────────────────
if (require.main === module || process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 VoyageAI server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  });
}

module.exports = app;
