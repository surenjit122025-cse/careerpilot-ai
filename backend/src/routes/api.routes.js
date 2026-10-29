import express from 'express';
import { getCareers, getCareerById } from '../controllers/career.controller.js';
import { getSkills, getSkillGaps, getSkillGraph } from '../controllers/skill.controller.js';
import { sendSuccess } from '../utils/response.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/health', (req, res) => {
  sendSuccess(res, 'CareerPilot API is running', { status: 'healthy' });
});

router.get('/careers', getCareers);
router.get('/careers/:id', getCareerById);
router.get('/skills', getSkills);
router.get('/skills/gaps', authenticate, authorize('student'), getSkillGaps);
router.get('/skills/graph', authenticate, authorize('student'), getSkillGraph);

export default router;
