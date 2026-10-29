import express from 'express';
import { getProfile, updateProfile, addSkill, updateSkill, removeSkill } from '../controllers/profile.controller.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { updateProfileSchema, addSkillSchema, updateSkillSchema } from '../validators/profile.validator.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));

router.get('/', getProfile);
router.put('/', validateRequest(updateProfileSchema), updateProfile);
router.post('/skills', validateRequest(addSkillSchema), addSkill);
router.put('/skills/:id', validateRequest(updateSkillSchema), updateSkill);
router.delete('/skills/:id', removeSkill);

export default router;
