import { apiClient } from './api';

export const jobService = {
  /**
   * Retrieves jobs with search, filtering, sorting, pagination, and personalized AI match
   */
  getJobs: async (filters = {}, pagination = { page: 1, limit: 9 }) => {
    const params = new URLSearchParams();
    if (pagination.page) params.append('page', pagination.page);
    if (pagination.limit) params.append('limit', pagination.limit);
    if (filters.search) params.append('search', filters.search);
    if (filters.role && filters.role !== 'all') params.append('role', filters.role);
    if (filters.location && filters.location !== 'all') params.append('location', filters.location);
    if (filters.experience && filters.experience !== 'all') params.append('experience', filters.experience);
    if (filters.workMode && filters.workMode !== 'all') params.append('workMode', filters.workMode);
    if (filters.company && filters.company !== 'all') params.append('company', filters.company);
    if (filters.skills) params.append('skills', filters.skills);
    if (filters.sort) params.append('sort', filters.sort);

    const res = await apiClient.get(`/jobs?${params.toString()}`);
    return res.data?.data || { jobs: [], pagination: {}, availableFilters: {} };
  },

  /**
   * Retrieves single job details with student match breakdown
   */
  getJobById: async (jobId) => {
    const res = await apiClient.get(`/jobs/${jobId}`);
    return res.data?.data;
  },

  /**
   * On-demand calculation of AI semantic match for candidate against job
   */
  matchJob: async (jobId) => {
    const res = await apiClient.post(`/jobs/${jobId}/match`);
    return res.data?.data;
  },

  /**
   * Retrieves top recommended jobs sorted by AI fit
   */
  getRecommendedJobs: async (limit = 6) => {
    const res = await apiClient.get(`/jobs/recommended?limit=${limit}`);
    return res.data?.data || [];
  },
};
