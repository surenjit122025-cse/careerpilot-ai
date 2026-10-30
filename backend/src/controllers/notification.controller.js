import { notificationService } from '../services/notificationService.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getNotifications = async (req, res, next) => {
  try {
    const { type, is_read, limit, page } = req.query;
    const data = await notificationService.getNotifications(req.user.id, {
      type,
      is_read,
      limit,
      page,
    });
    return sendSuccess(res, 'Notifications retrieved successfully', data, 200);
  } catch (error) {
    next(error);
  }
};

export const getUnreadCount = async (req, res, next) => {
  try {
    const data = await notificationService.getUnreadCount(req.user.id);
    return sendSuccess(res, 'Unread notification count retrieved', data, 200);
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Notification ID is required', 'VALIDATION_ERROR', 400);
    }
    const updated = await notificationService.markAsRead(req.user.id, id);
    return sendSuccess(res, 'Notification marked as read', updated, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const markAllAsRead = async (req, res, next) => {
  try {
    const result = await notificationService.markAllAsRead(req.user.id);
    return sendSuccess(res, 'All notifications marked as read', result, 200);
  } catch (error) {
    next(error);
  }
};

export const deleteNotification = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Notification ID is required', 'VALIDATION_ERROR', 400);
    }
    const result = await notificationService.deleteNotification(req.user.id, id);
    return sendSuccess(res, 'Notification deleted successfully', result, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const getPreferences = async (req, res, next) => {
  try {
    const prefs = await notificationService.getPreferences(req.user.id);
    return sendSuccess(res, 'Notification preferences retrieved', prefs, 200);
  } catch (error) {
    next(error);
  }
};

export const updatePreferences = async (req, res, next) => {
  try {
    const updated = await notificationService.updatePreferences(req.user.id, req.body || {});
    return sendSuccess(res, 'Notification preferences updated successfully', updated, 200);
  } catch (error) {
    next(error);
  }
};

export const createNotification = async (req, res, next) => {
  try {
    const { title, message, type, delivery_channel, action_url, metadata } = req.body;
    if (!title || !message) {
      return sendError(res, 'Title and message are required', 'VALIDATION_ERROR', 400);
    }
    const notif = await notificationService.createNotification(req.user.id, {
      title,
      message,
      type,
      delivery_channel,
      action_url,
      metadata,
    });
    return sendSuccess(res, 'Notification created', notif, 201);
  } catch (error) {
    next(error);
  }
};
