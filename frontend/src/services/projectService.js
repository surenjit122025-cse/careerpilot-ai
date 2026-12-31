import { apiClient } from './api';

export const projectService = {
  /**
   * Retrieves all recommended and active projects for the student
   */
  getProjects: async () => {
    const res = await apiClient.get('/projects');
    return res.data?.data || [];
  },

  /**
   * Generates or regenerates personalized AI project recommendations
   */
  recommendProjects: async (payload = {}) => {
    const res = await apiClient.post('/projects/recommend', payload);
    return res.data?.data || [];
  },

  /**
   * Generates a custom AI capstone blueprint for a specific topic or skill gap
   */
  generateCustomBlueprint: async ({ topic, difficulty = 'Intermediate' }) => {
    const res = await apiClient.post('/projects/blueprint', { topic, difficulty });
    return res.data?.data;
  },

  /**
   * Retrieves single project blueprint by ID
   */
  getProjectById: async (projectId) => {
    const res = await apiClient.get(`/projects/${projectId}`);
    return res.data?.data;
  },

  /**
   * Updates project tracking status (RECOMMENDED, IN_PROGRESS, COMPLETED)
   */
  updateProjectStatus: async (projectId, { status, github_url, live_demo_url }) => {
    const res = await apiClient.put(`/projects/${projectId}`, {
      status,
      github_url,
      live_demo_url,
    });
    return res.data?.data;
  },
};
