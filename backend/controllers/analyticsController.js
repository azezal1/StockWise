const Product = require('../models/Product');
const Sale = require('../models/Sale');
const mongoose = require('mongoose');

// @desc    Get dashboard data
// @route   GET /api/analytics/dashboard
// @access  Private
exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Total inventory value
    const inventoryStats = await Product.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId), isActive: true } },
      {
        $group: {
          _id: null,
          totalValue: { $sum: { $multiply: ['$quantity', '$price'] } },
          totalProducts: { $sum: 1 },
          lowStockCount: {
            $sum: { $cond: [{ $lte: ['$quantity', '$reorderLevel'] }, 1, 0] }
          }
        }
      }
    ]);

    // Today's sales
    const todaySales = await Sale.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: today },
          isReturned: false
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalProfit: { $sum: '$profit' },
          totalSales: { $sum: 1 }
        }
      }
    ]);

    // Top products (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const topProducts = await Sale.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: thirtyDaysAgo },
          isReturned: false
        }
      },
      {
        $group: {
          _id: '$productId',
          productName: { $first: '$productName' },
          totalQuantity: { $sum: '$quantitySold' },
          totalRevenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 5 }
    ]);

    // Recent activity (last 10 sales)
    const recentSales = await Sale.find({
      userId,
      isReturned: false
    })
      .populate('productId', 'name imageUrl')
      .sort({ createdAt: -1 })
      .limit(10)
      .select('productName totalAmount createdAt invoiceNumber');

    res.status(200).json({
      success: true,
      data: {
        inventory: inventoryStats[0] || {
          totalValue: 0,
          totalProducts: 0,
          lowStockCount: 0
        },
        todaySales: todaySales[0] || {
          totalRevenue: 0,
          totalProfit: 0,
          totalSales: 0
        },
        topProducts,
        recentActivity: recentSales
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get sales trends
// @route   GET /api/analytics/sales-trends
// @access  Private
exports.getSalesTrends = async (req, res, next) => {
  try {
    const { period = 'week' } = req.query;
    const userId = req.user.id;

    let days = 7;
    if (period === 'month') days = 30;
    if (period === 'year') days = 365;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const trends = await Sale.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: startDate },
          isReturned: false
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          revenue: { $sum: '$totalAmount' },
          profit: { $sum: '$profit' },
          sales: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: trends
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get top products
// @route   GET /api/analytics/top-products
// @access  Private
exports.getTopProducts = async (req, res, next) => {
  try {
    const { limit = 10, days = 30 } = req.query;
    const userId = req.user.id;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const topProducts = await Sale.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: startDate },
          isReturned: false
        }
      },
      {
        $group: {
          _id: '$productId',
          productName: { $first: '$productName' },
          totalQuantity: { $sum: '$quantitySold' },
          totalRevenue: { $sum: '$totalAmount' },
          totalProfit: { $sum: '$profit' },
          salesCount: { $sum: 1 }
        }
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: parseInt(limit) }
    ]);

    res.status(200).json({
      success: true,
      count: topProducts.length,
      data: topProducts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get slow-moving inventory
// @route   GET /api/analytics/slow-moving
// @access  Private
exports.getSlowMoving = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const userId = req.user.id;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Get products with sales in the period
    const productSales = await Sale.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: startDate },
          isReturned: false
        }
      },
      {
        $group: {
          _id: '$productId',
          totalSold: { $sum: '$quantitySold' }
        }
      }
    ]);

    const soldProductIds = productSales.map(p => p._id);

    // Get products with no sales or very low sales
    const slowMoving = await Product.find({
      userId,
      isActive: true,
      quantity: { $gt: 0 },
      $or: [
        { _id: { $nin: soldProductIds } },
        { _id: { $in: productSales.filter(p => p.totalSold < 5).map(p => p._id) } }
      ]
    })
      .select('name category quantity price cost createdAt')
      .sort({ createdAt: 1 })
      .limit(20);

    res.status(200).json({
      success: true,
      count: slowMoving.length,
      data: slowMoving
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get profit analysis
// @route   GET /api/analytics/profit-analysis
// @access  Private
exports.getProfitAnalysis = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const userId = req.user.id;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const profitAnalysis = await Sale.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: startDate },
          isReturned: false
        }
      },
      {
        $group: {
          _id: '$productId',
          productName: { $first: '$productName' },
          totalRevenue: { $sum: '$totalAmount' },
          totalCost: { $sum: { $multiply: ['$costPrice', '$quantitySold'] } },
          totalProfit: { $sum: '$profit' },
          quantitySold: { $sum: '$quantitySold' }
        }
      },
      {
        $addFields: {
          profitMargin: {
            $multiply: [
              { $divide: ['$totalProfit', '$totalRevenue'] },
              100
            ]
          }
        }
      },
      { $sort: { totalProfit: -1 } }
    ]);

    res.status(200).json({
      success: true,
      count: profitAnalysis.length,
      data: profitAnalysis
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get inventory value
// @route   GET /api/analytics/inventory-value
// @access  Private
exports.getInventoryValue = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const inventoryValue = await Product.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId), isActive: true } },
      {
        $group: {
          _id: '$category',
          totalValue: { $sum: { $multiply: ['$quantity', '$price'] } },
          totalCost: { $sum: { $multiply: ['$quantity', '$cost'] } },
          productCount: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' }
        }
      },
      { $sort: { totalValue: -1 } }
    ]);

    const totals = await Product.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId), isActive: true } },
      {
        $group: {
          _id: null,
          totalValue: { $sum: { $multiply: ['$quantity', '$price'] } },
          totalCost: { $sum: { $multiply: ['$quantity', '$cost'] } },
          totalProducts: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        byCategory: inventoryValue,
        totals: totals[0] || { totalValue: 0, totalCost: 0, totalProducts: 0 }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get sales forecast
// @route   GET /api/analytics/sales-forecast
// @access  Private
exports.getSalesForecast = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get last 30 days of sales
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const historicalSales = await Sale.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: thirtyDaysAgo },
          isReturned: false
        }
      },
      {
        $group: {
          _id: null,
          avgDailyRevenue: { $avg: '$totalAmount' },
          avgDailySales: { $avg: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          totalSales: { $sum: 1 }
        }
      }
    ]);

    const stats = historicalSales[0] || {
      avgDailyRevenue: 0,
      avgDailySales: 0,
      totalRevenue: 0,
      totalSales: 0
    };

    // Simple forecast (can be enhanced with ML models)
    const forecast = {
      nextWeek: {
        estimatedRevenue: stats.avgDailyRevenue * 7,
        estimatedSales: Math.round(stats.avgDailySales * 7)
      },
      nextMonth: {
        estimatedRevenue: stats.avgDailyRevenue * 30,
        estimatedSales: Math.round(stats.avgDailySales * 30)
      },
      historical: {
        last30Days: stats
      }
    };

    res.status(200).json({
      success: true,
      data: forecast
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
