import { Router } from 'express';
import { getSkills } from '../controllers/skill.controller.js';
import { validatePagination } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', validatePagination, getSkills);

export default router;
