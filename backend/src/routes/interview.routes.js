import express from 'express';
import {
  startInterview,
  submitAnswer,
  completeInterview,
  getInterviewById,
  getInterviewHistory,
  deleteInterview,
} from '../controllers/interview.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('STUDENT'));

// Start a new mock interview session
router.post('/start', startInterview);
router.post('/', startInterview);

// Interview history and performance analytics
router.get('/', getInterviewHistory);
router.get('/history', getInterviewHistory);

// Single interview session operations
router.get('/:id', getInterviewById);
router.post('/:id/answer', submitAnswer);
router.post('/:id/complete', completeInterview);
router.delete('/:id', deleteInterview);

export default router;
