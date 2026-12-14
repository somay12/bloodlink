import { Router } from 'express';
import {
  createCamp,
  createValidation,
  campIdValidation,
  deleteCamp,
  listCamps,
  listValidation,
  registerForCamp,
  unregisterFromCamp,
  updateCamp,
  updateValidation,
} from '../controllers/campController.js';
import { authorize, protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.get('/', listValidation, validate, listCamps);
router.post('/', protect, authorize('admin'), createValidation, validate, createCamp);
router.patch(
  '/:id',
  campIdValidation,
  validate,
  protect,
  authorize('admin'),
  updateValidation,
  validate,
  updateCamp
);
router.delete('/:id', campIdValidation, validate, protect, authorize('admin'), deleteCamp);
router.post('/:id/register', campIdValidation, validate, protect, registerForCamp);
router.delete('/:id/register', campIdValidation, validate, protect, unregisterFromCamp);

export default router;
