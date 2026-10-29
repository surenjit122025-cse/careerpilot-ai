import { Router } from 'express';
import {
  getCareers,
  getCareerById,
  recommendCareerRoles,
  getStoredRecommendations,
  selectTargetRole,
  getCurrentTargetCareer,
} from '../controllers/career.controller.js';
import { validatePagination, validateCareerId } from '../middleware/validateRequest.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// Phase 8: AI Career Recommendations & Target Role Selection (Student Role)
router.post('/recommend', authenticate, authorize('STUDENT'), recommendCareerRoles);
router.get('/recommendations', authenticate, authorize('STUDENT'), getStoredRecommendations);
router.post('/select', authenticate, authorize('STUDENT'), selectTargetRole);
router.get('/current', authenticate, authorize('STUDENT'), getCurrentTargetCareer);

// Phase 2: Career Roles Catalog & Specific Role Details
router.get('/', validatePagination, getCareers);
router.get('/:id', validateCareerId, getCareerById);

export default router;
