const router = require('express').Router();
const ctrl = require('../controllers/eventController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', ctrl.getAll);
router.post('/', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.create);
router.get('/:id', ctrl.getOne);
router.get('/:id/stats', ctrl.getStats);
router.put('/:id', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.update);
router.delete('/:id', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.remove);

module.exports = router;
