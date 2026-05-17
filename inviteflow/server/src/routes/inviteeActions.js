const router = require('express').Router();
const ctrl = require('../controllers/inviteeController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.put('/:id', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.update);
router.delete('/:id', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.remove);

module.exports = router;
