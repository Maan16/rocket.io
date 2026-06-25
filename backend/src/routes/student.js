const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { getMyExams, getMySubmissions } = require('../controllers/studentController');

const router = express.Router();

router.use(authenticate, requireRole('STUDENT'));

router.get('/exams', getMyExams);
router.get('/submissions', getMySubmissions);

module.exports = router;
