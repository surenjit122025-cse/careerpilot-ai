import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { getStudentAnalytics, recordSnapshot } from '../controllers/analytics.controller.js';

const router = Router();

// All analytics endpoints require authentication
router.use(authenticate);

router.get('/', getStudentAnalytics);
router.get('/student', getStudentAnalytics);
router.post('/snapshot', recordSnapshot);

export default router;
