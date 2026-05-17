const router = require('express').Router();
const ctrl = require('../controllers/templateController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', ctrl.getAll);
router.post('/', authorize('SUPER_ADMIN'), ctrl.create);
router.get('/:id', ctrl.getOne);
router.put('/:id', authorize('SUPER_ADMIN'), ctrl.update);
router.delete('/:id', authorize('SUPER_ADMIN'), ctrl.remove);

module.exports = router;
