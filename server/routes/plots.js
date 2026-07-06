const router = require('express').Router();
const ctrl = require('../controllers/plotController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth);
router.get('/', requireRole('Farmer', 'Admin', 'Manager'), ctrl.getPlots);
router.get('/:id', requireRole('Farmer', 'Admin', 'Manager'), ctrl.getPlot);
router.post('/', requireRole('Farmer', 'Admin', 'Manager'), ctrl.createPlot);
router.put('/:id', requireRole('Farmer', 'Admin', 'Manager'), ctrl.updatePlot);
router.delete('/:id', requireRole('Farmer', 'Admin', 'Manager'), ctrl.deletePlot);

module.exports = router;
