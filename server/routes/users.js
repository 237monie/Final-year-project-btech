const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/userController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('Admin'));

router.get('/', ctrl.getUsers);
router.get('/:id', ctrl.getUser);
router.post('/',
  body('full_name').notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('role').equals('Manager').withMessage('Can only create Manager accounts'),
  ctrl.createUser
);
router.put('/:id', ctrl.updateUser);
router.delete('/:id', ctrl.deactivateUser);

module.exports = router;
