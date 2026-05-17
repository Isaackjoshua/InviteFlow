const router = require('express').Router();
const ctrl = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/dashboard-stats', ctrl.getDashboardStats);
router.get('/', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.getAll);
router.post('/', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.create);
router.put('/:id', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.update);
router.delete('/:id', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.remove);

module.exports = router;
