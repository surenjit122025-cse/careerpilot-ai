import express from 'express';
import { getProjects, getProjectById, recommendProjects } from '../controllers/project.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post('/recommend', recommendProjects);

export default router;
