const express = require('express');
const { body } = require('express-validator');
const { authenticate, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { startSubmission, saveAnswer, submitExam, getSubmission } = require('../controllers/submissionController');

const router = express.Router();

router.use(authenticate);

router.post('/start', requireRole('STUDENT'), [
  body('examId').notEmpty().withMessage('Exam ID required.'),
], validate, startSubmission);

router.post('/:id/answers', requireRole('STUDENT'), [
  body('questionId').notEmpty(),
], validate, saveAnswer);

router.post('/:id/submit', requireRole('STUDENT'), submitExam);
router.get('/:id', getSubmission);

module.exports = router;
