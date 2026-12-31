import express from 'express';
import {
  startInterview,
  submitAnswer,
  completeInterview,
  getInterviewById,
  getInterviewHistory,
  deleteInterview,
  reviewCode,
} from '../controllers/interview.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  startInterviewSchema,
  submitInterviewAnswerSchema,
  reviewCodeSchema,
} from '../validators/core.validator.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('STUDENT'));

// Start a new mock interview session
router.post('/start', validateRequest(startInterviewSchema), startInterview);
router.post('/', validateRequest(startInterviewSchema), startInterview);

// Interview history and performance analytics
router.get('/', getInterviewHistory);
router.get('/history', getInterviewHistory);

// Single interview session operations
router.get('/:id', getInterviewById);
router.post('/:id/answer', validateRequest(submitInterviewAnswerSchema), submitAnswer);
router.post('/:id/complete', completeInterview);
router.post('/:id/code-review', validateRequest(reviewCodeSchema), reviewCode);
router.delete('/:id', deleteInterview);

export default router;
