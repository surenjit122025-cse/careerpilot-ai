import { apiClient } from './api';

export const applicationService = {
  /**
   * Retrieves all applications with search, filtering, sorting, and statistics
   */
  getApplications: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters.company && filters.company !== 'all') params.append('company', filters.company);
    if (filters.sort) params.append('sort', filters.sort);

    const res = await apiClient.get(`/applications?${params.toString()}`);
    return res.data?.data || { applications: [], statistics: {} };
  },

  /**
   * Retrieves single application by ID
   */
  getApplicationById: async (id) => {
    const res = await apiClient.get(`/applications/${id}`);
    return res.data?.data;
  },

  /**
   * Records a new job application
   */
  createApplication: async (data) => {
    const res = await apiClient.post('/applications', data);
    return res.data?.data;
  },

  /**
   * Updates an application (status move, interview date, notes, etc.)
   */
  updateApplication: async (id, data) => {
    const res = await apiClient.put(`/applications/${id}`, data);
    return res.data?.data;
  },

  /**
   * Deletes an application from pipeline
   */
  deleteApplication: async (id) => {
    const res = await apiClient.delete(`/applications/${id}`);
    return res.data?.data;
  },

  /**
   * Retrieves pipeline statistics
   */
  getStats: async () => {
    const res = await apiClient.get('/applications/stats');
    return res.data?.data;
  },
};
