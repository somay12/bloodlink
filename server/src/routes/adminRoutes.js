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

router.use(protect, authorize('admin'));

router.get('/users', userListValidation, validate, listUsers);
router.patch('/users/:id/verify', userIdValidation, validate, toggleUserVerification);
router.patch('/users/:id/block', userIdValidation, validate, toggleUserBlock);
router.get('/requests', requestListValidation, validate, listAllRequests);
router.patch('/requests/:id/close', setRequestClosedValidation, validate, closeRequest);
router.get('/analytics', getAnalytics);

export default router;
