const router = require('express').Router();
const saleController = require('../controllers/saleController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.get('/', authenticate, saleController.getAll);
router.get('/report/daily', authenticate, saleController.getDailyReport);
router.get('/:id', authenticate, saleController.getById);
router.post('/', authenticate, saleController.create);
router.put('/:id/cancel', authenticate, authorize('admin'), saleController.cancel);

module.exports = router;
