const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.use(verifyToken);

// GET /api/dashboard/stats
router.get('/stats', dashboardController.getStats);

module.exports = router;
