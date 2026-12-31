import express from 'express';
import {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getStatistics,
} from '../controllers/application.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createApplicationSchema,
  updateApplicationSchema,
} from '../validators/core.validator.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('STUDENT'));

router.post('/', validateRequest(createApplicationSchema), createApplication);
router.get('/', getApplications);
router.get('/stats', getStatistics);
router.get('/:id', getApplicationById);
router.put('/:id', validateRequest(updateApplicationSchema), updateApplication);
router.delete('/:id', deleteApplication);

export default router;
