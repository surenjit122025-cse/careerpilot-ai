import express from 'express';
import {
  getProjects,
  getProjectById,
  recommendProjects,
  generateProjectBlueprint,
  updateProjectStatus,
} from '../controllers/project.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('STUDENT'));

router.get('/', getProjects);
router.post('/recommend', recommendProjects);
router.post('/blueprint', generateProjectBlueprint);
router.get('/:id', getProjectById);
router.put('/:id', updateProjectStatus);
router.put('/:id/status', updateProjectStatus);

export default router;
