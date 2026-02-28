const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const upload = require('../middleware/upload');
const productController = require('../controllers/productController');

// Validation rules
const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('quantity').isInt({ min: 0 }).withMessage('Quantity must be a positive number'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('cost').isFloat({ min: 0 }).withMessage('Cost must be a positive number'),
  body('reorderLevel').optional().isInt({ min: 0 }).withMessage('Reorder level must be a positive number')
];

// Routes
router.get('/stats', protect, productController.getProductStats);
router.get('/low-stock', protect, productController.getLowStockProducts);
router.get('/export', protect, productController.exportProducts);
router.post('/bulk-import', protect, upload.single('file'), productController.bulkImport);

router.route('/')
  .get(protect, productController.getProducts)
  .post(protect, upload.single('image'), productValidation, validate, productController.createProduct);

router.route('/:id')
  .get(protect, productController.getProduct)
  .put(protect, upload.single('image'), productController.updateProduct)
  .delete(protect, productController.deleteProduct);

router.post('/:id/image', protect, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image'
      });
    }

    const Product = require('../models/Product');
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { imageUrl: `/uploads/${req.file.filename}` },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully',
      data: product
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
