const router = require('express').Router();
const ctrl = require('../controllers/inputController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('Farmer'));
router.get('/', ctrl.getInputs);
router.post('/', ctrl.createInput);
router.put('/:id', ctrl.updateInput);
router.delete('/:id', ctrl.deleteInput);

module.exports = router;
