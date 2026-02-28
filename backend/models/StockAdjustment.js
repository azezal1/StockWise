const mongoose = require('mongoose');

const stockAdjustmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    index: true
  },
  quantityChange: {
    type: Number,
    required: true
  },
  adjustmentType: {
    type: String,
    enum: ['addition', 'removal', 'correction', 'damaged', 'returned', 'sale'],
    required: true
  },
  reason: {
    type: String,
    required: true,
    trim: true
  },
  previousQuantity: {
    type: Number,
    required: true
  },
  newQuantity: {
    type: Number,
    required: true
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
stockAdjustmentSchema.index({ userId: 1, createdAt: -1 });
stockAdjustmentSchema.index({ productId: 1, createdAt: -1 });

module.exports = mongoose.model('StockAdjustment', stockAdjustmentSchema);
