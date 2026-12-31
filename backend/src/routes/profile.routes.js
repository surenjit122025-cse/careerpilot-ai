import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  uploadAvatar,
  removeAvatar,
  addSkill,
  updateSkill,
  deleteSkill,
  getPublicPortfolio,
} from '../controllers/profile.controller.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  updateProfileSchema,
  addSkillSchema,
  updateSkillSchema,
} from '../validators/profile.validator.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { handleAvatarUpload } from '../middleware/upload.js';

const router = Router();

// Public shareable student portfolio (read-only, safe fields only — no auth required)
router.get('/public/:id', getPublicPortfolio);

// All student profile routes require valid STUDENT authentication & authorization
router.use(authenticate);
router.use(authorize('STUDENT'));

// Profile Details & Picture
router.get('/', getProfile);
router.put('/', validateRequest(updateProfileSchema), updateProfile);
router.post('/avatar', handleAvatarUpload, uploadAvatar);
router.delete('/avatar', removeAvatar);

// Profile Skills (Normalized student_skills)
router.post('/skills', validateRequest(addSkillSchema), addSkill);
router.put('/skills/:id', validateRequest(updateSkillSchema), updateSkill);
router.delete('/skills/:id', deleteSkill);

export default router;
