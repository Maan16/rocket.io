const express = require('express');
const { body } = require('express-validator');
const { authenticate, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { markAnswer } = require('../controllers/resultController');

const router = express.Router();

router.use(authenticate);

router.post('/mark-answer/:answerId', requireRole('ADMIN', 'TEACHER'), [
  body('marksAwarded').isInt({ min: 0 }).withMessage('Marks must be a non-negative integer.'),
], validate, markAnswer);

module.exports = router;
