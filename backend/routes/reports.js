const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const reportsController = require('../controllers/reportsController');

router.get('/sales', protect, reportsController.getSalesReport);
router.get('/inventory', protect, reportsController.getInventoryReport);
router.get('/profit-loss', protect, reportsController.getProfitLossReport);

module.exports = router;
