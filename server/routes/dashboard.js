const router = require('express').Router();
const ctrl = require('../controllers/dashboardController');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, ctrl.getDashboard);

module.exports = router;
