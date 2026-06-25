const express = require('express');
const { body } = require('express-validator');
const { authenticate, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  getMe, updateProfile, updateAccessibilityProfile,
  changePassword, getAllUsers, toggleUserActive
} = require('../controllers/userController');

const router = express.Router();

router.use(authenticate);

router.get('/me', getMe);
router.put('/me', [body('fullName').trim().isLength({ min: 2 })], validate, updateProfile);
router.put('/me/accessibility', updateAccessibilityProfile);
router.put('/me/password', [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 }),
], validate, changePassword);

// Admin only
router.get('/', requireRole('ADMIN'), getAllUsers);
router.patch('/:id/toggle-active', requireRole('ADMIN'), toggleUserActive);

module.exports = router;
