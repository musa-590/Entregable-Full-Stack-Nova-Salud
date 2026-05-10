const router = require('express').Router();
const productController = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.get('/', authenticate, productController.getAll);
router.get('/search', authenticate, productController.search);
router.get('/alerts/low-stock', authenticate, productController.getLowStock);
router.get('/:id', authenticate, productController.getById);
router.post('/', authenticate, authorize('admin', 'farmaceutico'), productController.create);
router.put('/:id', authenticate, authorize('admin', 'farmaceutico'), productController.update);
router.delete('/:id', authenticate, authorize('admin'), productController.remove);
router.patch('/:id/stock', authenticate, authorize('admin', 'farmaceutico'), productController.updateStock);

module.exports = router;
