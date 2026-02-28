const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const customerController = require('../controllers/customerController');

const customerValidation = [
  body('name').trim().notEmpty().withMessage('Customer name is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('email').optional().isEmail().withMessage('Please provide a valid email')
];

router.route('/')
  .get(protect, customerController.getCustomers)
  .post(protect, customerValidation, validate, customerController.createCustomer);

router.route('/:id')
  .get(protect, customerController.getCustomer)
  .put(protect, customerController.updateCustomer)
  .delete(protect, customerController.deleteCustomer);

module.exports = router;
