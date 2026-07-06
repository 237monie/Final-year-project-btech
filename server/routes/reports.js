const router = require('express').Router();
const ctrl = require('../controllers/reportController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('Admin', 'Manager'));
router.get('/history', ctrl.getReportHistory);
router.get('/:type', ctrl.getReport);

module.exports = router;
