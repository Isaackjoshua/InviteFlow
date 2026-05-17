const router = require('express').Router();
const { scan, getCheckIns } = require('../controllers/verifyController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.post('/scan', scan);
router.get('/events/:eventId/checkins', getCheckIns);

module.exports = router;
