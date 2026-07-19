const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/global', dashboardController.getGlobalStats);

// Protected routes
router.use(verifyToken);
router.get('/stats', dashboardController.getStats);

module.exports = router;
