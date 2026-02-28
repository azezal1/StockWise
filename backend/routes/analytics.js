const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const analyticsController = require('../controllers/analyticsController');

router.get('/dashboard', protect, analyticsController.getDashboard);
router.get('/sales-trends', protect, analyticsController.getSalesTrends);
router.get('/top-products', protect, analyticsController.getTopProducts);
router.get('/slow-moving', protect, analyticsController.getSlowMoving);
router.get('/profit-analysis', protect, analyticsController.getProfitAnalysis);
router.get('/inventory-value', protect, analyticsController.getInventoryValue);
router.get('/sales-forecast', protect, analyticsController.getSalesForecast);

module.exports = router;
