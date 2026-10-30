import express from 'express';
import {
  getContextSummary,
  createConversation,
  getConversations,
  getConversationById,
  sendMessage,
  deleteConversation,
} from '../controllers/assistant.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('STUDENT'));

// Context snapshot
router.get('/context', getContextSummary);

// Conversations management
router.post('/conversations', createConversation);
router.get('/conversations', getConversations);
router.get('/conversations/:id', getConversationById);
router.post('/conversations/:id/messages', sendMessage);
router.delete('/conversations/:id', deleteConversation);

export default router;
