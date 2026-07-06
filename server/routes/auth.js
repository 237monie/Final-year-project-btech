const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');

router.post('/login',
  body('email_or_username').notEmpty().withMessage('Email or username is required'),
  body('password').notEmpty().withMessage('Password is required'),
  ctrl.login
);

router.post('/logout', ctrl.logout);
router.get('/me', requireAuth, ctrl.me);

router.post('/register/farmer',
  body('full_name').notEmpty().trim(),
  body('email').isEmail().normalizeEmail(),
  body('phone').notEmpty(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('farm_name').notEmpty(),
  body('farm_location').notEmpty(),
  body('farm_size_ha').isFloat({ min: 0.1 }),
  body('crop_types').notEmpty(),
  ctrl.registerFarmer
);

router.post('/register/viewer',
  body('full_name').notEmpty().trim(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ctrl.registerViewer
);

module.exports = router;
