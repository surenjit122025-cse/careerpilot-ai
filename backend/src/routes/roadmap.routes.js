import { Router } from 'express';
import {
  generateRoadmap,
  getActiveRoadmap,
  getRoadmapById,
  updateRoadmapItemStatus,
} from '../controllers/roadmap.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// Guarded routes for authenticated students
router.post('/generate', authenticate, authorize('STUDENT'), generateRoadmap);
router.get('/', authenticate, authorize('STUDENT'), getActiveRoadmap);
router.get('/:id', authenticate, authorize('STUDENT'), getRoadmapById);
router.put('/items/:id', authenticate, authorize('STUDENT'), updateRoadmapItemStatus);

export default router;
