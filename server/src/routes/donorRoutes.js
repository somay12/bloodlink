import { Router } from 'express';
import {
  donorListValidation,
  donorIdValidation,
  getDonationHistory,
  getEligibility,
  listDonors,
  listNearbyDonors,
  nearbyValidation,
  requestDonorContact,
  toggleAvailability,
} from '../controllers/donorController.js';
import { authorize, protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.get('/', donorListValidation, validate, listDonors);
router.get('/nearby', nearbyValidation, validate, listNearbyDonors);
router.patch('/availability', protect, authorize('donor'), toggleAvailability);
router.get('/me/history', protect, authorize('donor'), getDonationHistory);
router.get('/me/eligibility', protect, authorize('donor'), getEligibility);
router.post('/:id/contact', donorIdValidation, validate, protect, requestDonorContact);

export default router;
