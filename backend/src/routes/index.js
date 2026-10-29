import { Router } from 'express';
import healthRoutes from './health.routes.js';
import skillRoutes from './skill.routes.js';
import careerRoutes from './career.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/skills', skillRoutes);
router.use('/careers', careerRoutes);

export default router;
