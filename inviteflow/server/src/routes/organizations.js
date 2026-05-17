const router = require('express').Router();
const ctrl = require('../controllers/organizationController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', authorize('SUPER_ADMIN'), ctrl.getAll);
router.post('/', authorize('SUPER_ADMIN'), ctrl.create);
router.get('/:id', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.getOne);
router.put('/:id', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.update);
router.delete('/:id', authorize('SUPER_ADMIN'), ctrl.remove);

module.exports = router;
