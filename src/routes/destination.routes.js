const express = require('express');
const destinationController = require('../controllers/destination.controller');

const router = express.Router();

// GET /api/destinations — public
router.get('/', destinationController.getAllDestinations);

// GET /api/destinations/:id — public
router.get('/:id', destinationController.getDestinationById);

module.exports = router;
