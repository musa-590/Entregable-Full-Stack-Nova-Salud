const router = require('express').Router();
const supplierController = require('../controllers/supplierController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.get('/', authenticate, supplierController.getAll);
router.get('/:id', authenticate, supplierController.getById);
router.post('/', authenticate, authorize('admin', 'farmaceutico'), supplierController.create);
router.put('/:id', authenticate, authorize('admin', 'farmaceutico'), supplierController.update);
router.delete('/:id', authenticate, authorize('admin'), supplierController.remove);

module.exports = router;
