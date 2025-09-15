const express = require('express');
const { body } = require('express-validator');
const {
  getScraps,
  getScrap,
  createScrap,
  updateScrap,
  deleteScrap,
  getUserScraps,
  getScrapStats
} = require('../controllers/scrapController');
const { auth, authorize } = require('../middleware/auth');
const { upload, handleMulterError } = require('../middleware/upload');

const router = express.Router();

// Validation rules for scrap creation/update
const scrapValidation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 20, max: 1000 })
    .withMessage('Description must be between 20 and 1000 characters'),
  body('category')
    .isIn(['paper', 'metal', 'plastic', 'e-waste', 'glass', 'textile', 'cardboard', 'other'])
    .withMessage('Invalid category selected'),
  body('pricePerUnit')
    .isFloat({ min: 0.01 })
    .withMessage('Price per unit must be a positive number'),
  body('condition')
    .optional()
    .isIn(['excellent', 'good', 'fair', 'poor'])
    .withMessage('Invalid condition selected')
];

// Public routes
router.get('/', getScraps);
router.get('/stats', getScrapStats);
router.get('/:id', getScrap);

// Private routes
router.use(auth); // All routes below require authentication

// Seller only routes
router.post(
  '/',
  authorize('seller'),
  upload.array('images', 5),
  handleMulterError,
  scrapValidation,
  createScrap
);

router.put(
  '/:id',
  upload.array('images', 5),
  handleMulterError,
  updateScrap
);

router.delete('/:id', deleteScrap);

// User's own scraps
router.get('/user/my-scraps', authorize('seller'), getUserScraps);

module.exports = router;