import { Router } from 'express';
import { getSkills, getSkillGaps, getSkillGraph } from '../controllers/skill.controller.js';
import { validatePagination } from '../middleware/validateRequest.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// Platform skill catalog
router.get('/', validatePagination, getSkills);

// Student skill gap analysis & graph (Guarded by JWT Auth & STUDENT role)
router.get('/gaps', authenticate, authorize('STUDENT'), getSkillGaps);
router.get('/graph', authenticate, authorize('STUDENT'), getSkillGraph);

export default router;
