const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const stockAdjustmentController = require('../controllers/stockAdjustmentController');

const adjustmentValidation = [
  body('productId').notEmpty().withMessage('Product ID is required'),
  body('quantityChange').isInt().withMessage('Quantity change must be an integer'),
  body('adjustmentType').isIn(['addition', 'removal', 'correction', 'damaged', 'returned']).withMessage('Invalid adjustment type'),
  body('reason').trim().notEmpty().withMessage('Reason is required')
];

router.get('/product/:productId', protect, stockAdjustmentController.getProductAdjustments);

router.route('/')
  .get(protect, stockAdjustmentController.getStockAdjustments)
  .post(protect, adjustmentValidation, validate, stockAdjustmentController.createStockAdjustment);

module.exports = router;
