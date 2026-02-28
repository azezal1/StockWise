const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const StockAdjustment = require('../models/StockAdjustment');
const { v4: uuidv4 } = require('uuid');

// Generate invoice number
const generateInvoiceNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `INV-${year}${month}${day}-${random}`;
};

// @desc    Get all sales
// @route   GET /api/sales
// @access  Private
exports.getSales = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      startDate,
      endDate,
      productId,
      paymentMethod,
      customerId,
      search
    } = req.query;

    // Build query
    const query = { userId: req.user.id };

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    if (productId) query.productId = productId;
    if (paymentMethod) query.paymentMethod = paymentMethod;
    if (customerId) query.customerId = customerId;
    
    if (search) {
      query.$or = [
        { productName: { $regex: search, $options: 'i' } },
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } }
      ];
    }

    // Execute query with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const sales = await Sale.find(query)
      .populate('productId', 'name category imageUrl')
      .populate('customerId', 'name phone')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Sale.countDocuments(query);

    res.status(200).json({
      success: true,
      count: sales.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: sales
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single sale
// @route   GET /api/sales/:id
// @access  Private
exports.getSale = async (req, res, next) => {
  try {
    const sale = await Sale.findOne({
      _id: req.params.id,
      userId: req.user.id
    })
      .populate('productId', 'name category imageUrl')
      .populate('customerId', 'name phone email');

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Sale not found'
      });
    }

    res.status(200).json({
      success: true,
      data: sale
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new sale
// @route   POST /api/sales
// @access  Private
exports.createSale = async (req, res, next) => {
  try {
    const { productId, quantitySold, salePrice, paymentMethod, customerName, customerPhone, customerId, notes } = req.body;

    // Get product
    const product = await Product.findOne({
      _id: productId,
      userId: req.user.id,
      isActive: true
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check stock availability
    if (product.quantity < quantitySold) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${product.quantity}`
      });
    }

    // Calculate amounts
    const totalAmount = salePrice * quantitySold;
    const profit = (salePrice - product.cost) * quantitySold;

    // Create sale
    const sale = await Sale.create({
      userId: req.user.id,
      productId,
      productName: product.name,
      quantitySold,
      salePrice,
      costPrice: product.cost,
      totalAmount,
      profit,
      paymentMethod,
      customerName,
      customerPhone,
      customerId,
      notes,
      invoiceNumber: generateInvoiceNumber()
    });

    // Update product stock
    product.quantity -= quantitySold;
    await product.save();

    // Create stock adjustment log
    await StockAdjustment.create({
      userId: req.user.id,
      productId,
      quantityChange: -quantitySold,
      adjustmentType: 'sale',
      reason: `Sale - Invoice: ${sale.invoiceNumber}`,
      previousQuantity: product.quantity + quantitySold,
      newQuantity: product.quantity,
      performedBy: req.user.id
    });

    // Update customer if exists
    if (customerId) {
      await Customer.findByIdAndUpdate(customerId, {
        $inc: { totalPurchases: 1, totalSpent: totalAmount },
        lastPurchaseDate: new Date()
      });
    }

    res.status(201).json({
      success: true,
      message: 'Sale created successfully',
      data: sale
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Process return/refund
// @route   POST /api/sales/return/:id
// @access  Private
exports.returnSale = async (req, res, next) => {
  try {
    const sale = await Sale.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Sale not found'
      });
    }

    if (sale.isReturned) {
      return res.status(400).json({
        success: false,
        message: 'Sale already returned'
      });
    }

    // Restore product stock
    const product = await Product.findById(sale.productId);
    if (product) {
      const previousQuantity = product.quantity;
      product.quantity += sale.quantitySold;
      await product.save();

      // Create stock adjustment log
      await StockAdjustment.create({
        userId: req.user.id,
        productId: sale.productId,
        quantityChange: sale.quantitySold,
        adjustmentType: 'returned',
        reason: `Return - Invoice: ${sale.invoiceNumber}`,
        previousQuantity,
        newQuantity: product.quantity,
        performedBy: req.user.id
      });
    }

    // Mark sale as returned
    sale.isReturned = true;
    sale.returnedAt = new Date();
    await sale.save();

    // Update customer if exists
    if (sale.customerId) {
      await Customer.findByIdAndUpdate(sale.customerId, {
        $inc: { totalPurchases: -1, totalSpent: -sale.totalAmount }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Sale returned successfully',
      data: sale
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel sale
// @route   DELETE /api/sales/:id
// @access  Private
exports.cancelSale = async (req, res, next) => {
  try {
    const sale = await Sale.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Sale not found'
      });
    }

    // Restore product stock
    const product = await Product.findById(sale.productId);
    if (product) {
      const previousQuantity = product.quantity;
      product.quantity += sale.quantitySold;
      await product.save();

      // Create stock adjustment log
      await StockAdjustment.create({
        userId: req.user.id,
        productId: sale.productId,
        quantityChange: sale.quantitySold,
        adjustmentType: 'returned',
        reason: `Sale cancelled - Invoice: ${sale.invoiceNumber}`,
        previousQuantity,
        newQuantity: product.quantity,
        performedBy: req.user.id
      });
    }

    // Update customer if exists
    if (sale.customerId) {
      await Customer.findByIdAndUpdate(sale.customerId, {
        $inc: { totalPurchases: -1, totalSpent: -sale.totalAmount }
      });
    }

    // Delete sale
    await sale.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Sale cancelled successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get sales statistics
// @route   GET /api/sales/stats
// @access  Private
exports.getSalesStats = async (req, res, next) => {
  try {
    const { period = 'today' } = req.query;

    let startDate;
    const endDate = new Date();

    switch (period) {
      case 'today':
        startDate = new Date();
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'week':
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate = new Date();
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      default:
        startDate = new Date(0);
    }

    const stats = await Sale.aggregate([
      {
        $match: {
          userId: req.user.id,
          createdAt: { $gte: startDate, $lte: endDate },
          isReturned: false
        }
      },
      {
        $group: {
          _id: null,
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          totalProfit: { $sum: '$profit' },
          totalItemsSold: { $sum: '$quantitySold' },
          averageSaleValue: { $avg: '$totalAmount' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: stats[0] || {
        totalSales: 0,
        totalRevenue: 0,
        totalProfit: 0,
        totalItemsSold: 0,
        averageSaleValue: 0
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent sales
// @route   GET /api/sales/recent
// @access  Private
exports.getRecentSales = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const sales = await Sale.find({
      userId: req.user.id,
      isReturned: false
    })
      .populate('productId', 'name imageUrl')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: sales.length,
      data: sales
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get daily summary
// @route   GET /api/sales/daily-summary
// @access  Private
exports.getDailySummary = async (req, res, next) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const summary = await Sale.aggregate([
      {
        $match: {
          userId: req.user.id,
          createdAt: { $gte: startOfDay },
          isReturned: false
        }
      },
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          total: { $sum: '$totalAmount' }
        }
      }
    ]);

    const totalStats = await Sale.aggregate([
      {
        $match: {
          userId: req.user.id,
          createdAt: { $gte: startOfDay },
          isReturned: false
        }
      },
      {
        $group: {
          _id: null,
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          totalProfit: { $sum: '$profit' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        byPaymentMethod: summary,
        totals: totalStats[0] || { totalSales: 0, totalRevenue: 0, totalProfit: 0 }
      }
    });
  } catch (error) {
    next(error);
  }
};
