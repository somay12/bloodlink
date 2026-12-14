import { Router } from 'express';
import {
  closeRequest,
  getAnalytics,
  listAllRequests,
  listUsers,
  requestListValidation,
  setRequestClosedValidation,
  toggleUserBlock,
  toggleUserVerification,
  userIdValidation,
  userListValidation,
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.get('/users', protect, authorize('admin'), userListValidation, validate, listUsers);
router.patch(
  '/users/:id/verify',
  userIdValidation,
  validate,
  protect,
  authorize('admin'),
  toggleUserVerification
);
router.patch(
  '/users/:id/block',
  userIdValidation,
  validate,
  protect,
  authorize('admin'),
  toggleUserBlock
);
router.get('/requests', protect, authorize('admin'), requestListValidation, validate, listAllRequests);
router.patch(
  '/requests/:id/close',
  setRequestClosedValidation,
  validate,
  protect,
  authorize('admin'),
  closeRequest
);
router.get('/analytics', protect, authorize('admin'), getAnalytics);

export default router;
