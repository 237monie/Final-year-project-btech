const router = require('express').Router();
const ctrl = require('../controllers/loanController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth);
router.get('/', requireRole('Farmer', 'Admin', 'Manager'), ctrl.getLoans);
router.get('/:id', requireRole('Farmer', 'Admin', 'Manager'), ctrl.getLoan);
router.post('/', requireRole('Farmer'), ctrl.applyLoan);
router.post('/:id/approve', requireRole('Admin', 'Manager'), ctrl.approveLoan);
router.post('/:id/reject', requireRole('Admin', 'Manager'), ctrl.rejectLoan);
router.post('/:id/repayment', requireRole('Farmer', 'Admin', 'Manager'), ctrl.addRepayment);
router.delete('/:id', requireRole('Farmer', 'Admin', 'Manager'), ctrl.deleteLoan);

module.exports = router;
