const router = require('express').Router();
const ctrl = require('../controllers/produceController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.get('/catalog', ctrl.getCatalog);
router.get('/detail/:id', ctrl.getProduceById);

router.use(requireAuth);
router.get('/', requireRole('Farmer', 'Admin', 'Manager'), ctrl.getProduce);
router.post('/', requireRole('Farmer'), ctrl.createProduce);
router.put('/:id', requireRole('Farmer', 'Admin', 'Manager'), ctrl.updateProduce);
router.delete('/:id', requireRole('Farmer', 'Admin', 'Manager'), ctrl.deleteProduce);

module.exports = router;
