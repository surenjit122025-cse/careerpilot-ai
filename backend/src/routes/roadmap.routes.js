import express from 'express';
import { generateRoadmap, getRoadmap, updateRoadmapItemStatus } from '../controllers/roadmap.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));

router.post('/generate', generateRoadmap);
router.get('/', getRoadmap);
router.put('/items/:id', updateRoadmapItemStatus);

export default router;
