const Product = require('../models/Product');
const StockAdjustment = require('../models/StockAdjustment');
const Category = require('../models/Category');
const csv = require('csv-parser');
const { Parser } = require('json2csv');
const fs = require('fs');
const path = require('path');

// @desc    Get all products
// @route   GET /api/products
// @access  Private
exports.getProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      category,
      lowStock,
      isActive,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = { userId: req.user.id };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { barcode: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    if (lowStock === 'true') {
      query.$expr = { $lte: ['$quantity', '$reorderLevel'] };
    }

    // Execute query with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const products = await Product.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Product.countDocuments(query);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Private
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private
exports.createProduct = async (req, res, next) => {
  try {
    req.body.userId = req.user.id;

    // Handle image upload if present
    if (req.file) {
      req.body.imageUrl = `/uploads/${req.file.filename}`;
    }

    const product = await Product.create(req.body);

    // Update category count
    if (product.category) {
      await Category.findOneAndUpdate(
        { userId: req.user.id, name: product.category },
        { $inc: { productCount: 1 } },
        { upsert: true }
      );
    }

    // Create stock adjustment log
    await StockAdjustment.create({
      userId: req.user.id,
      productId: product._id,
      quantityChange: product.quantity,
      adjustmentType: 'addition',
      reason: 'Initial stock',
      previousQuantity: 0,
      newQuantity: product.quantity,
      performedBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const previousQuantity = product.quantity;
    const previousCategory = product.category;

    // Handle image upload if present
    if (req.file) {
      req.body.imageUrl = `/uploads/${req.file.filename}`;
    }

    product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    // Log stock adjustment if quantity changed
    if (req.body.quantity !== undefined && req.body.quantity !== previousQuantity) {
      await StockAdjustment.create({
        userId: req.user.id,
        productId: product._id,
        quantityChange: req.body.quantity - previousQuantity,
        adjustmentType: 'correction',
        reason: req.body.adjustmentReason || 'Manual adjustment',
        previousQuantity,
        newQuantity: req.body.quantity,
        performedBy: req.user.id
      });
    }

    // Update category counts if category changed
    if (req.body.category && req.body.category !== previousCategory) {
      await Category.findOneAndUpdate(
        { userId: req.user.id, name: previousCategory },
        { $inc: { productCount: -1 } }
      );
      await Category.findOneAndUpdate(
        { userId: req.user.id, name: req.body.category },
        { $inc: { productCount: 1 } },
        { upsert: true }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product (soft delete)
// @route   DELETE /api/products/:id
// @access  Private
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Soft delete
    product.isActive = false;
    await product.save();

    // Update category count
    await Category.findOneAndUpdate(
      { userId: req.user.id, name: product.category },
      { $inc: { productCount: -1 } }
    );

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get low stock products
// @route   GET /api/products/low-stock
// @access  Private
exports.getLowStockProducts = async (req, res, next) => {
  try {
    const products = await Product.find({
      userId: req.user.id,
      isActive: true,
      $expr: { $lte: ['$quantity', '$reorderLevel'] }
    }).sort({ quantity: 1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get product statistics
// @route   GET /api/products/stats
// @access  Private
exports.getProductStats = async (req, res, next) => {
  try {
    const stats = await Product.aggregate([
      { $match: { userId: req.user.id } },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          activeProducts: {
            $sum: { $cond: ['$isActive', 1, 0] }
          },
          inactiveProducts: {
            $sum: { $cond: ['$isActive', 0, 1] }
          },
          lowStockProducts: {
            $sum: { $cond: [{ $lte: ['$quantity', '$reorderLevel'] }, 1, 0] }
          },
          outOfStockProducts: {
            $sum: { $cond: [{ $eq: ['$quantity', 0] }, 1, 0] }
          },
          totalInventoryValue: {
            $sum: { $multiply: ['$quantity', '$price'] }
          },
          totalCostValue: {
            $sum: { $multiply: ['$quantity', '$cost'] }
          }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: stats[0] || {
        totalProducts: 0,
        activeProducts: 0,
        inactiveProducts: 0,
        lowStockProducts: 0,
        outOfStockProducts: 0,
        totalInventoryValue: 0,
        totalCostValue: 0
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export products to CSV
// @route   GET /api/products/export
// @access  Private
exports.exportProducts = async (req, res, next) => {
  try {
    const products = await Product.find({
      userId: req.user.id,
      isActive: true
    }).lean();

    const fields = ['name', 'category', 'quantity', 'price', 'cost', 'reorderLevel', 'supplier', 'sku', 'barcode', 'unit'];
    const parser = new Parser({ fields });
    const csv = parser.parse(products);

    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', 'attachment; filename=products.csv');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk import products from CSV
// @route   POST /api/products/bulk-import
// @access  Private
exports.bulkImport = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a CSV file'
      });
    }

    const products = [];
    const filePath = req.file.path;

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        products.push({
          userId: req.user.id,
          name: row.name,
          category: row.category,
          quantity: parseInt(row.quantity) || 0,
          price: parseFloat(row.price) || 0,
          cost: parseFloat(row.cost) || 0,
          reorderLevel: parseInt(row.reorderLevel) || 10,
          supplier: row.supplier || '',
          sku: row.sku || '',
          barcode: row.barcode || '',
          unit: row.unit || 'piece'
        });
      })
      .on('end', async () => {
        try {
          const result = await Product.insertMany(products, { ordered: false });
          
          // Delete uploaded file
          fs.unlinkSync(filePath);

          res.status(201).json({
            success: true,
            message: `${result.length} products imported successfully`,
            data: result
          });
        } catch (error) {
          fs.unlinkSync(filePath);
          next(error);
        }
      });
  } catch (error) {
    next(error);
  }
};
