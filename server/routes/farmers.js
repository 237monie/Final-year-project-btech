const router = require('express').Router();
const ctrl = require('../controllers/farmerController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth);

router.get('/me', requireRole('Farmer'), ctrl.getMyProfile);
router.put('/me', requireRole('Farmer'), ctrl.updateMyProfile);

router.get('/', requireRole('Admin', 'Manager'), ctrl.getFarmers);
router.get('/:id', requireRole('Admin', 'Manager'), ctrl.getFarmer);
router.post('/', requireRole('Admin', 'Manager'), ctrl.createFarmer);
router.put('/:id', requireRole('Admin', 'Manager'), ctrl.updateFarmer);
router.delete('/:id', requireRole('Admin', 'Manager'), ctrl.deleteFarmer);

module.exports = router;
