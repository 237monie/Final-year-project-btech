const router = require('express').Router();
const ctrl = require('../controllers/financeController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('Admin', 'Manager'));
router.get('/', ctrl.getRecords);
router.post('/', ctrl.createRecord);
router.put('/:id', ctrl.updateRecord);
router.delete('/:id', ctrl.deleteRecord);

module.exports = router;
