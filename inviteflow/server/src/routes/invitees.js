const router = require('express').Router({ mergeParams: true });
const ctrl = require('../controllers/inviteeController');
const { authenticate, authorize } = require('../middleware/auth');
const { csvUpload } = require('../middleware/upload');

router.use(authenticate);
router.get('/', ctrl.getAll);
router.post('/', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.create);
router.post('/bulk-import', authorize('SUPER_ADMIN', 'ADMIN'), csvUpload.single('file'), ctrl.bulkImport);
router.post('/generate-codes', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.generateCodes);
router.post('/generate-cards', authorize('SUPER_ADMIN', 'ADMIN'), ctrl.generateCards);
router.get('/export', ctrl.exportInvitees);

module.exports = router;
