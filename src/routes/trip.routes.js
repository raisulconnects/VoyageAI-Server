const express = require('express');
const { body } = require('express-validator');
const tripController = require('../controllers/trip.controller');
const { verifyToken } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// All trip routes are protected
router.use(verifyToken);

// GET /api/trips/saved — must come before /:id
router.get('/saved', tripController.getSavedTrips);

// GET /api/trips
router.get('/', tripController.getAllTrips);

// POST /api/trips
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('destination').trim().notEmpty().withMessage('Destination is required'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('endDate').isISO8601().withMessage('Valid end date is required'),
    body('budget').isNumeric().withMessage('Budget must be a number'),
  ],
  validate,
  tripController.createTrip
);

// GET /api/trips/:id
router.get('/:id', tripController.getTripById);

// PUT /api/trips/:id
router.put('/:id', tripController.updateTrip);

// DELETE /api/trips/:id
router.delete('/:id', tripController.deleteTrip);

// PATCH /api/trips/:id/save
router.patch('/:id/save', tripController.toggleSave);

module.exports = router;
