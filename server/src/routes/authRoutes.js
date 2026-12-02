/**
 * authRoutes.js – Express routes for authentication, profile, and password reset.
 */
import { Router } from 'express';
import { body } from 'express-validator';
import * as authController from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { authLimiter } from '../middleware/rateLimitMiddleware.js';
import { uploadAvatarMiddleware } from '../middleware/uploadMiddleware.js';

const router = Router();

const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .toLowerCase(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be at least 8 characters long'),
  body('theme')
    .optional()
    .isIn(['light', 'dark'])
    .withMessage('Theme must be light or dark'),
  body('timezone')
    .optional()
    .isString()
    .isLength({ max: 64 })
    .withMessage('Invalid timezone'),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .toLowerCase(),
  body('password').notEmpty().withMessage('Password is required'),
];

const profileValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('theme')
    .optional()
    .isIn(['light', 'dark'])
    .withMessage('Theme must be light or dark'),
  body('preferences.emailNotifications')
    .optional()
    .isBoolean()
    .withMessage('emailNotifications must be a boolean'),
  body('preferences.browserNotifications')
    .optional()
    .isBoolean()
    .withMessage('browserNotifications must be a boolean'),
  body('preferences.timezone')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 64 })
    .withMessage('Invalid timezone'),
  body('preferences.defaultReminderOffsetDays')
    .optional()
    .isInt({ min: 0, max: 90 })
    .withMessage('Default reminder offset must be between 0 and 90 days'),
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 8, max: 128 })
    .withMessage('New password must be at least 8 characters long'),
];

const forgotPasswordValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .toLowerCase(),
];

const resetPasswordValidation = [
  body('token').trim().notEmpty().withMessage('Reset token is required'),
  body('password')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be at least 8 characters long'),
];

// Public auth routes (rate-limited)
router.post('/register', authLimiter, registerValidation, validate, authController.register);
router.post('/login', authLimiter, loginValidation, validate, authController.login);
router.post('/logout', authController.logout);
router.post('/forgot-password', authLimiter, forgotPasswordValidation, validate, authController.forgotPassword);
router.post('/reset-password', authLimiter, resetPasswordValidation, validate, authController.resetPassword);

// Protected account routes
router.get('/me', protect, authController.getMe);
router.patch('/profile', protect, profileValidation, validate, authController.updateProfile);
router.post('/avatar', protect, uploadAvatarMiddleware, authController.uploadAvatar);
router.delete('/avatar', protect, authController.deleteAvatar);
router.patch('/password', protect, changePasswordValidation, validate, authController.changePassword);

export default router;
