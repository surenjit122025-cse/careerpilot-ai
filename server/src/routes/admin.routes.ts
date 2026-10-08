import { Router } from 'express';
import { getDashboardAnalytics } from '../controllers/admin.controller';

const router = Router();

router.get('/dashboard', getDashboardAnalytics);

export default router;
