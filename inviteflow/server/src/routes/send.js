const router = require('express').Router({ mergeParams: true });
const { sendInvitations } = require('../controllers/sendController');
const { resend } = require('../controllers/sendController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.post('/', authorize('SUPER_ADMIN', 'ADMIN'), sendInvitations);

const singleRouter = require('express').Router();
singleRouter.use(authenticate);
singleRouter.post('/:id/resend', authorize('SUPER_ADMIN', 'ADMIN'), resend);

module.exports = { sendRouter: router, resendRouter: singleRouter };
