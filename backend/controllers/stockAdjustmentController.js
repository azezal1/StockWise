const StockAdjustment = require('../models/StockAdjustment');
const Product = require('../models/Product');

// @desc    Get all stock adjustments
// @route   GET /api/stock-adjustments
// @access  Private
exports.getStockAdjustments = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      productId,
      adjustmentType,
      startDate,
      endDate
    } = req.query;

    const query = { userId: req.user.id };

    if (productId) query.productId = productId;
    if (adjustmentType) query.adjustmentType = adjustmentType;
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const adjustments = await StockAdjustment.find(query)
      .populate('productId', 'name category')
      .populate('performedBy', 'username')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await StockAdjustment.countDocuments(query);

    res.status(200).json({
      success: true,
      count: adjustments.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: adjustments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create stock adjustment
// @route   POST /api/stock-adjustments
// @access  Private
exports.createStockAdjustment = async (req, res, next) => {
  try {
    const { productId, quantityChange, adjustmentType, reason } = req.body;

    const product = await Product.findOne({
      _id: productId,
      userId: req.user.id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const previousQuantity = product.quantity;
    const newQuantity = previousQuantity + quantityChange;

    if (newQuantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Adjustment would result in negative stock'
      });
    }

    // Update product quantity
    product.quantity = newQuantity;
    await product.save();

    // Create adjustment record
    const adjustment = await StockAdjustment.create({
      userId: req.user.id,
      productId,
      quantityChange,
      adjustmentType,
      reason,
      previousQuantity,
      newQuantity,
      performedBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Stock adjustment created successfully',
      data: adjustment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get adjustments for specific product
// @route   GET /api/stock-adjustments/product/:productId
// @access  Private
exports.getProductAdjustments = async (req, res, next) => {
  try {
    const adjustments = await StockAdjustment.find({
      userId: req.user.id,
      productId: req.params.productId
    })
      .populate('performedBy', 'username')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: adjustments.length,
      data: adjustments
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
