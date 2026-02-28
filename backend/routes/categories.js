const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const categoryController = require('../controllers/categoryController');

const categoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required')
];

router.route('/')
  .get(protect, categoryController.getCategories)
  .post(protect, categoryValidation, validate, categoryController.createCategory);

router.route('/:id')
  .put(protect, categoryController.updateCategory)
  .delete(protect, categoryController.deleteCategory);

module.exports = router;
