const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/user.controller');
const { verifyToken } = require('../middleware/auth');
const validate = require('../middleware/validate');
const profileLimiter = require('../middleware/profileLimiter');

const router = express.Router();

router.use(verifyToken);

// GET /api/users/me
router.get('/me', userController.getProfile);

// PUT /api/users/me
router.put(
  '/me',
  profileLimiter,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().withMessage('Valid email required').normalizeEmail(),
    body('bio').optional().isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters'),
  ],
  validate,
  userController.updateProfile
);

module.exports = router;
