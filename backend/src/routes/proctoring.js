const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { logEvent, getLogs, getSnapshot } = require('../controllers/proctoringController');

const router = express.Router();

router.use(authenticate);

router.post('/log', requireRole('STUDENT'), logEvent);
router.get('/:submissionId', requireRole('ADMIN', 'TEACHER', 'PROCTOR'), getLogs);
router.get('/snapshot/:logId', requireRole('ADMIN', 'TEACHER', 'PROCTOR'), getSnapshot);

module.exports = router;
