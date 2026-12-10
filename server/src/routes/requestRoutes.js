import { Router } from 'express';
import {
  createRequest,
  createValidation,
  getMyRequests,
  getRequestById,
  fulfillRequest,
  fulfillValidation,
  listRequestResponses,
  listRespondedRequests,
  listRequests,
  listValidation,
  respondToRequest,
  respondValidation,
  requestIdValidation,
  responseStatusValidation,
  updateRequest,
  updateRequestResponse,
} from '../controllers/requestController.js';
import { authorize, protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.get('/', listValidation, validate, listRequests);
router.post(
  '/',
  protect,
  authorize('requester', 'admin'),
  createValidation,
  validate,
  createRequest
);
router.get('/mine', protect, getMyRequests);
router.get('/responded', protect, authorize('donor'), listRespondedRequests);
router.get('/:id/responses', protect, requestIdValidation, validate, listRequestResponses);
router.patch(
  '/:id/responses/:donorId',
  protect,
  responseStatusValidation,
  validate,
  updateRequestResponse
);
router.patch(
  '/:id/fulfill',
  protect,
  fulfillValidation,
  validate,
  fulfillRequest
);
router.get('/:id', getRequestById);
router.patch('/:id', protect, updateRequest);
router.post(
  '/:id/respond',
  protect,
  authorize('donor'),
  respondValidation,
  validate,
  respondToRequest
);

export default router;
