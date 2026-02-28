const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const salesController = require('../controllers/salesController');

// Validation rules
const saleValidation = [
  body('productId').notEmpty().withMessage('Product ID is required'),
  body('quantitySold').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('salePrice').isFloat({ min: 0 }).withMessage('Sale price must be a positive number'),
  body('paymentMethod').isIn(['cash', 'card', 'upi', 'other']).withMessage('Invalid payment method')
];

// Routes
router.get('/stats', protect, salesController.getSalesStats);
router.get('/recent', protect, salesController.getRecentSales);
router.get('/daily-summary', protect, salesController.getDailySummary);
router.post('/return/:id', protect, salesController.returnSale);

router.route('/')
  .get(protect, salesController.getSales)
  .post(protect, saleValidation, validate, salesController.createSale);

router.route('/:id')
  .get(protect, salesController.getSale)
  .delete(protect, salesController.cancelSale);

module.exports = router;
