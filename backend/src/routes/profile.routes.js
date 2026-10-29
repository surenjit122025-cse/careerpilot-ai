import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  addSkill,
  updateSkill,
  deleteSkill,
} from '../controllers/profile.controller.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  updateProfileSchema,
  addSkillSchema,
  updateSkillSchema,
} from '../validators/profile.validator.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// All student profile routes require valid STUDENT authentication & authorization
router.use(authenticate);
router.use(authorize('STUDENT'));

// Profile Details
router.get('/', getProfile);
router.put('/', validateRequest(updateProfileSchema), updateProfile);

// Profile Skills (Normalized student_skills)
router.post('/skills', validateRequest(addSkillSchema), addSkill);
router.put('/skills/:id', validateRequest(updateSkillSchema), updateSkill);
router.delete('/skills/:id', deleteSkill);

export default router;
