const Sale = require('../models/Sale');
const Product = require('../models/Product');
const { Parser } = require('json2csv');
const mongoose = require('mongoose');

// @desc    Get sales report
// @route   GET /api/reports/sales
// @access  Private
exports.getSalesReport = async (req, res, next) => {
  try {
    const { startDate, endDate, format = 'json' } = req.query;
    const userId = req.user.id;

    const query = {
      userId: new mongoose.Types.ObjectId(userId),
      isReturned: false
    };

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const sales = await Sale.find(query)
      .populate('productId', 'name category')
      .sort({ createdAt: -1 });

    const summary = await Sale.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          totalProfit: { $sum: '$profit' },
          totalItemsSold: { $sum: '$quantitySold' }
        }
      }
    ]);

    const reportData = {
      period: {
        startDate: startDate || 'All time',
        endDate: endDate || 'Present'
      },
      summary: summary[0] || {
        totalSales: 0,
        totalRevenue: 0,
        totalProfit: 0,
        totalItemsSold: 0
      },
      sales
    };

    if (format === 'csv') {
      const fields = ['invoiceNumber', 'productName', 'quantitySold', 'salePrice', 'totalAmount', 'profit', 'paymentMethod', 'createdAt'];
      const parser = new Parser({ fields });
      const csv = parser.parse(sales);

      res.header('Content-Type', 'text/csv');
      res.header('Content-Disposition', 'attachment; filename=sales-report.csv');
      return res.send(csv);
    }

    res.status(200).json({
      success: true,
      data: reportData
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get inventory report
// @route   GET /api/reports/inventory
// @access  Private
exports.getInventoryReport = async (req, res, next) => {
  try {
    const { format = 'json' } = req.query;
    const userId = req.user.id;

    const products = await Product.find({
      userId,
      isActive: true
    }).sort({ category: 1, name: 1 });

    const summary = await Product.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId), isActive: true } },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalValue: { $sum: { $multiply: ['$quantity', '$price'] } },
          totalCost: { $sum: { $multiply: ['$quantity', '$cost'] } },
          lowStockCount: {
            $sum: { $cond: [{ $lte: ['$quantity', '$reorderLevel'] }, 1, 0] }
          },
          outOfStockCount: {
            $sum: { $cond: [{ $eq: ['$quantity', 0] }, 1, 0] }
          }
        }
      }
    ]);

    const reportData = {
      generatedAt: new Date(),
      summary: summary[0] || {
        totalProducts: 0,
        totalValue: 0,
        totalCost: 0,
        lowStockCount: 0,
        outOfStockCount: 0
      },
      products
    };

    if (format === 'csv') {
      const fields = ['name', 'category', 'quantity', 'price', 'cost', 'reorderLevel', 'supplier', 'sku'];
      const parser = new Parser({ fields });
      const csv = parser.parse(products);

      res.header('Content-Type', 'text/csv');
      res.header('Content-Disposition', 'attachment; filename=inventory-report.csv');
      return res.send(csv);
    }

    res.status(200).json({
      success: true,
      data: reportData
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get profit/loss statement
// @route   GET /api/reports/profit-loss
// @access  Private
exports.getProfitLossReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user.id;

    const query = {
      userId: new mongoose.Types.ObjectId(userId),
      isReturned: false
    };

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const profitLoss = await Sale.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalCost: { $sum: { $multiply: ['$costPrice', '$quantitySold'] } },
          totalProfit: { $sum: '$profit' },
          totalSales: { $sum: 1 }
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
      }
    ]);

    const byCategory = await Sale.aggregate([
      { $match: query },
      {
        $lookup: {
          from: 'products',
          localField: 'productId',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $group: {
          _id: '$product.category',
          revenue: { $sum: '$totalAmount' },
          profit: { $sum: '$profit' },
          sales: { $sum: 1 }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        period: {
          startDate: startDate || 'All time',
          endDate: endDate || 'Present'
        },
        summary: profitLoss[0] || {
          totalRevenue: 0,
          totalCost: 0,
          totalProfit: 0,
          totalSales: 0,
          profitMargin: 0
        },
        byCategory
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
