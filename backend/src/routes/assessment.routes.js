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
import { validateRequest } from '../middleware/validateRequest.js';
import {
  startAssessmentSchema,
  assessmentSessionSchema,
  submitAssessmentAnswerSchema,
} from '../validators/core.validator.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('STUDENT'));

router.get('/available', getAvailableAssessments);
router.get('/history', getAssessmentHistory);
router.get('/:id', getAssessmentById);
router.post('/start', validateRequest(startAssessmentSchema), startAssessment);
router.post('/next', validateRequest(assessmentSessionSchema), getNextQuestion);
router.post('/submit', validateRequest(submitAssessmentAnswerSchema), submitAnswer);
router.post('/complete', validateRequest(assessmentSessionSchema), completeAssessment);

export default router;
