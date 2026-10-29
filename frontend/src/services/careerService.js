import { apiClient } from './api';

export const careerService = {
  /**
   * Retrieves computed career recommendations for the student
   */
  getRecommendations: async () => {
    const res = await apiClient.get('/career/recommendations');
    return res.data?.data;
  },

  /**
   * Forces re-computation of AI career recommendations
   */
  calculateRecommendations: async () => {
    const res = await apiClient.post('/career/recommend');
    return res.data?.data;
  },

  /**
   * Selects a career role as student's primary target and generates skill-gap analysis
   */
  selectTargetRole: async (careerRoleId) => {
    const res = await apiClient.post('/career/select', {
      career_role_id: careerRoleId,
    });
    return res.data?.data;
  },

  /**
   * Retrieves the currently selected target role and its skill-gap breakdown
   */
  getCurrentTargetCareer: async () => {
    const res = await apiClient.get('/career/current');
    return res.data?.data;
  },

  /**
   * Retrieves all canonical career roles from the Phase 2 catalog
   */
  getCareersCatalog: async (params = {}) => {
    const res = await apiClient.get('/careers', { params });
    return res.data?.data;
  },

  /**
   * Retrieves detailed career role by ID or slug
   */
  getCareerById: async (id) => {
    const res = await apiClient.get(`/careers/${id}`);
    return res.data?.data;
  },
};
