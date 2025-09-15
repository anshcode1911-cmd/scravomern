const express = require('express');
const { body } = require('express-validator');
const {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  getOrderStats,
  cancelOrder
} = require('../controllers/orderController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Validation for order creation
const createOrderValidation = [
  body('scrapId')
    .isMongoId()
    .withMessage('Invalid scrap ID'),
  body('quantity')
    .isFloat({ min: 0.01 })
    .withMessage('Quantity must be a positive number'),
  body('deliveryMethod')
    .optional()
    .isIn(['pickup', 'delivery', 'shipping'])
    .withMessage('Invalid delivery method'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters')
];

// Status update validation
const statusUpdateValidation = [
  body('status')
    .isIn(['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'disputed'])
    .withMessage('Invalid status'),
  body('note')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Note cannot exceed 500 characters')
];

// All routes require authentication
router.use(auth);

// Routes
router.get('/', getOrders);
router.get('/stats', getOrderStats);
router.post('/', authorize('buyer'), createOrderValidation, createOrder);
router.get('/:id', getOrder);
router.put('/:id/status', statusUpdateValidation, updateOrderStatus);
router.delete('/:id', cancelOrder);

module.exports = router;