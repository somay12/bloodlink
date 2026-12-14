import { Router } from 'express';
import { body } from 'express-validator';
import {
  deleteMe,
  exportMe,
  getMe,
  login,
  register,
  updatePassword,
  updateProfile,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimiters.js';
import validate from '../middleware/validate.js';
import profileFieldValidation from '../utils/profileValidation.js';

const router = Router();

const registerValidation = [
  body('name').isString().withMessage('Name is required').bail().trim().notEmpty(),
  body('email').isString().withMessage('A valid email is required').bail().trim().isEmail().normalizeEmail(),
  body('password')
    .isString()
    .withMessage('Password must be a string')
    .bail()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .bail()
    .matches(/[A-Za-z]/)
    .withMessage('Password must contain at least one letter')
    .bail()
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number'),
  body('consent')
    .custom((value) => value === true)
    .withMessage('Consent must be accepted'),
  body('role').optional().isIn(['donor', 'requester']).withMessage('Role must be donor or requester'),
  ...profileFieldValidation,
];

const loginValidation = [
  body('email').isString().withMessage('A valid email is required').bail().trim().isEmail().normalizeEmail(),
  body('password').isString().withMessage('Password is required').bail().notEmpty(),
];

const profileValidation = [
  body('name').optional().isString().withMessage('Name must be a string').bail().trim().notEmpty(),
  body().custom((value, { req }) => {
    const updates = req.body;
    if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
      throw new Error('Profile updates must be a JSON object');
    }

    const forbiddenFields = ['role', 'email', 'passwordHash', 'isVerified', 'isBlocked'];
    const forbiddenField = forbiddenFields.find((field) =>
      Object.prototype.hasOwnProperty.call(updates, field)
    );
    if (forbiddenField) {
      throw new Error(`${forbiddenField} cannot be changed through this endpoint`);
    }

    if (
      req.user.role !== 'donor' &&
      ['bloodGroup', 'isAvailable'].some((field) =>
        Object.prototype.hasOwnProperty.call(updates, field)
      )
    ) {
      throw new Error('Blood group and availability can only be changed by donors');
    }

    if (!Object.keys(updates).some((field) =>
      ['name', 'phone', 'city', 'state', 'dob', 'weight', 'location', 'bloodGroup', 'isAvailable'].includes(field)
    )) {
      throw new Error('At least one editable profile field is required');
    }

    return true;
  }),
  ...profileFieldValidation,
  body('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('Availability must be a boolean')
    .bail()
    .toBoolean(),
];

const passwordValidation = [
  body('currentPassword').isString().withMessage('Current password is required').bail().notEmpty(),
  body('newPassword')
    .isString()
    .withMessage('New password is required')
    .bail()
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters')
    .bail()
    .matches(/[A-Za-z]/)
    .withMessage('New password must contain at least one letter')
    .bail()
    .matches(/[0-9]/)
    .withMessage('New password must contain at least one number'),
];

const deleteAccountValidation = [
  body('currentPassword')
    .isString()
    .withMessage('Current password is required')
    .bail()
    .notEmpty(),
];

router.post('/register', registerLimiter, registerValidation, validate, register);
router.post('/login', loginLimiter, loginValidation, validate, login);
router.get('/me/export', protect, exportMe);
router.get('/me', protect, getMe);
router.delete('/me', protect, deleteAccountValidation, validate, deleteMe);
router.patch('/profile', protect, profileValidation, validate, updateProfile);
router.patch('/password', protect, passwordValidation, validate, updatePassword);

export default router;
