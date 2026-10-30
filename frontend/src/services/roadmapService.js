import { apiClient } from './api';

export const roadmapService = {
  /**
   * Generates or regenerates a personalized roadmap for the student
   * @param {string|null} careerRoleId - Optional specific target career role ID
   */
  generateRoadmap: async (careerRoleId = null) => {
    const payload = careerRoleId ? { career_role_id: careerRoleId } : {};
    const res = await apiClient.post('/roadmap/generate', payload);
    return res.data?.data;
  },

  /**
   * Retrieves the student's active roadmap (auto-generating if none exists)
   */
  getActiveRoadmap: async () => {
    const res = await apiClient.get('/roadmap');
    return res.data?.data;
  },

  /**
   * Retrieves a specific roadmap by ID
   * @param {string} roadmapId
   */
  getRoadmapById: async (roadmapId) => {
    const res = await apiClient.get(`/roadmap/${roadmapId}`);
    return res.data?.data;
  },

  /**
   * Updates a roadmap phase status (NOT_STARTED, IN_PROGRESS, COMPLETED)
   * @param {string} itemId
   * @param {'NOT_STARTED'|'IN_PROGRESS'|'COMPLETED'} status
   * @param {string} [notes]
   */
  updateItemStatus: async (itemId, status, notes = '') => {
    const res = await apiClient.put(`/roadmap/items/${itemId}`, { status, notes });
    return res.data?.data;
  },
};
