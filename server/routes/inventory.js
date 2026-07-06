const router = require('express').Router();
const ctrl = require('../controllers/inventoryController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth);
router.get('/', requireRole('Farmer', 'Admin', 'Manager'), ctrl.getInventory);
router.put('/:id', requireRole('Admin', 'Manager'), ctrl.updateInventory);

module.exports = router;
