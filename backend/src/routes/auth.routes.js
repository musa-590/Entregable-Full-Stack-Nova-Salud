const { body } = require('express-validator');
const router = require('express').Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

router.post('/login',
  [body('email').isEmail(), body('password').isLength({ min: 1 })],
  authController.login
);

router.post('/register',
  [body('nombre').isLength({ min: 1 }), body('email').isEmail(), body('password').isLength({ min: 6 })],
  authController.register
);

router.get('/me', authenticate, authController.me);

router.put('/change-password',
  authenticate,
  [body('currentPassword').isLength({ min: 1 }), body('newPassword').isLength({ min: 6 })],
  authController.changePassword
);

module.exports = router;
