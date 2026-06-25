const express = require('express');
const { body } = require('express-validator');
const { authenticate, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  createExam, getExams, getExamById, updateExam,
  addQuestion, assignExam, publishExam, deleteExam
} = require('../controllers/examController');
const { getExamSubmissions } = require('../controllers/submissionController');
const { getExamResults, exportResults } = require('../controllers/resultController');

const router = express.Router();

router.use(authenticate);

router.post('/', requireRole('ADMIN', 'TEACHER'), [
  body('title').trim().isLength({ min: 3 }).withMessage('Title required.'),
  body('durationMins').isInt({ min: 1 }).withMessage('Duration required.'),
  body('startTime').isISO8601().withMessage('Valid start time required.'),
  body('endTime').isISO8601().withMessage('Valid end time required.'),
], validate, createExam);

router.get('/', requireRole('ADMIN', 'TEACHER', 'PROCTOR'), getExams);
router.get('/:id', getExamById);

router.put('/:id', requireRole('ADMIN', 'TEACHER'), updateExam);
router.delete('/:id', requireRole('ADMIN', 'TEACHER'), deleteExam);
router.post('/:id/publish', requireRole('ADMIN', 'TEACHER'), publishExam);

router.post('/:id/questions', requireRole('ADMIN', 'TEACHER'), [
  body('questionText').trim().isLength({ min: 5 }).withMessage('Question text required.'),
  body('questionType').isIn(['MCQ', 'SHORT_ANSWER', 'LONG_ANSWER']).withMessage('Invalid question type.'),
], validate, addQuestion);

router.post('/:id/assign', requireRole('ADMIN', 'TEACHER'), [
  body('studentIds').isArray({ min: 1 }).withMessage('At least one student ID required.'),
], validate, assignExam);

router.get('/:examId/submissions', requireRole('ADMIN', 'TEACHER', 'PROCTOR'), getExamSubmissions);
router.get('/:examId/results', requireRole('ADMIN', 'TEACHER'), getExamResults);
router.get('/:examId/results/export', requireRole('ADMIN', 'TEACHER'), exportResults);

module.exports = router;
