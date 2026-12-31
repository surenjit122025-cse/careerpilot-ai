import express from 'express';
import {
  getContextSummary,
  createConversation,
  getConversations,
  getConversationById,
  sendMessage,
  deleteConversation,
  tailorApplication,
  getJobPrepBrief,
} from '../controllers/assistant.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  assistantMessageSchema,
  tailorApplicationSchema,
  jobPrepSchema,
} from '../validators/core.validator.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('STUDENT'));

// Context snapshot & job application tailoring / prep brief
router.get('/context', getContextSummary);
router.post('/tailor-application', validateRequest(tailorApplicationSchema), tailorApplication);
router.post('/job-prep', validateRequest(jobPrepSchema), getJobPrepBrief);

// Conversations management
router.post('/conversations', createConversation);
router.get('/conversations', getConversations);
router.get('/conversations/:id', getConversationById);
router.post('/conversations/:id/messages', validateRequest(assistantMessageSchema), sendMessage);
router.delete('/conversations/:id', deleteConversation);

export default router;
