const express = require('express');
const { body } = require('express-validator');
const { register, login, refresh, logout } = require('../controllers/authController');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.post('/register', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required.'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  body('fullName').trim().isLength({ min: 2 }).withMessage('Full name required.'),
  body('role').optional().isIn(['ADMIN', 'TEACHER', 'STUDENT', 'PROCTOR']).withMessage('Invalid role.'),
], validate, register);

router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty().withMessage('Password required.'),
], validate, login);

router.post('/refresh', refresh);
router.post('/logout', logout);

module.exports = router;
