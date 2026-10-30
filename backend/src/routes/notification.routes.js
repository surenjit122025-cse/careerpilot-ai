import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getPreferences,
  updatePreferences,
  createNotification,
} from '../controllers/notification.controller.js';

const router = Router();

// All notification routes require authentication
router.use(authenticate);

// Specific named endpoints first
router.get('/unread-count', getUnreadCount);
router.put('/read-all', markAllAsRead);
router.get('/preferences', getPreferences);
router.put('/preferences', updatePreferences);

// Root collection endpoints
router.get('/', getNotifications);
router.post('/', createNotification);

// Parameterized item endpoints
router.put('/:id/read', markAsRead);
router.delete('/:id', deleteNotification);

export default router;
