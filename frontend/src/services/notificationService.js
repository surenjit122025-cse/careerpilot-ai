import { apiClient } from './api';

export const notificationService = {
  /**
   * Retrieves paginated notifications with optional type and read status filters
   */
  getNotifications: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.type && filters.type !== 'all') params.append('type', filters.type);
    if (filters.is_read !== undefined && filters.is_read !== 'all') params.append('is_read', filters.is_read);
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.page) params.append('page', filters.page);

    const res = await apiClient.get(`/notifications?${params.toString()}`);
    return res.data?.data || { notifications: [], unread_count: 0, total: 0 };
  },

  /**
   * Retrieves fast unread notification count
   */
  getUnreadCount: async () => {
    const res = await apiClient.get('/notifications/unread-count');
    return res.data?.data || { unread_count: 0 };
  },

  /**
   * Marks a single notification as read
   */
  markAsRead: async (id) => {
    const res = await apiClient.put(`/notifications/${id}/read`);
    return res.data?.data;
  },

  /**
   * Marks all notifications as read
   */
  markAllAsRead: async () => {
    const res = await apiClient.put('/notifications/read-all');
    return res.data?.data;
  },

  /**
   * Deletes a notification
   */
  deleteNotification: async (id) => {
    const res = await apiClient.delete(`/notifications/${id}`);
    return res.data?.data;
  },

  /**
   * Retrieves user notification preferences
   */
  getPreferences: async () => {
    const res = await apiClient.get('/notifications/preferences');
    return res.data?.data;
  },

  /**
   * Updates notification preferences
   */
  updatePreferences: async (preferences) => {
    const res = await apiClient.put('/notifications/preferences', preferences);
    return res.data?.data;
  },

  /**
   * Dispatches/creates a notification
   */
  createNotification: async (data) => {
    const res = await apiClient.post('/notifications', data);
    return res.data?.data;
  },
};
