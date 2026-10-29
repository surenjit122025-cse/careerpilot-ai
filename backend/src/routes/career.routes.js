import express from 'express';
import { recommendCareers, selectTargetCareer, getCareerRecommendations, getCurrentCareer } from '../controllers/career.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));

router.post('/recommend', recommendCareers);
router.post('/select', selectTargetCareer);
router.get('/recommendations', getCareerRecommendations);
router.get('/current', getCurrentCareer);

export default router;
