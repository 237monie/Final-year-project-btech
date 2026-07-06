const router = require('express').Router();
const ctrl = require('../controllers/saleController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth);
router.get('/', requireRole('Farmer', 'Admin', 'Manager'), ctrl.getSales);
router.post('/', requireRole('Farmer'), ctrl.createSale);
router.put('/:id', requireRole('Farmer', 'Admin', 'Manager'), ctrl.updateSale);
router.delete('/:id', requireRole('Farmer', 'Admin', 'Manager'), ctrl.deleteSale);

module.exports = router;
