import express from 'express';
import {
  getAvailableAssessments,
  startAssessment,
  getNextQuestion,
  submitAnswer,
  completeAssessment,
  getAssessmentHistory,
  getAssessmentById,
} from '../controllers/assessment.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('STUDENT'));

router.get('/available', getAvailableAssessments);
router.get('/history', getAssessmentHistory);
router.get('/:id', getAssessmentById);
router.post('/start', startAssessment);
router.post('/next', getNextQuestion);
router.post('/submit', submitAnswer);
router.post('/complete', completeAssessment);

export default router;
