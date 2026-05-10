const router = require('express').Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/stats', authenticate, dashboardController.getStats);
router.get('/alerts', authenticate, dashboardController.getAlerts);
router.get('/top-products', authenticate, dashboardController.getTopProducts);
router.get('/weekly-sales', authenticate, dashboardController.getWeeklySales);
router.patch('/alerts/:id/read', authenticate, dashboardController.markAlertRead);

module.exports = router;
