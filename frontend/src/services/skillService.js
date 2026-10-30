import { apiClient } from './api';

export const skillService = {
  /**
   * Retrieves deep skill gap analysis comparing student's skills vs target career
   * @param {string|null} careerRoleId - Optional role ID or slug to evaluate against
   */
  getSkillGaps: async (careerRoleId = null) => {
    const params = careerRoleId ? { career_role_id: careerRoleId } : {};
    const res = await apiClient.get('/skills/gaps', { params });
    return res.data?.data;
  },

  /**
   * Retrieves 4-tier interactive skill graph DAG: Career -> Core -> Advanced -> Prerequisites
   * @param {string|null} careerRoleId - Optional role ID or slug to evaluate against
   */
  getSkillGraph: async (careerRoleId = null) => {
    const params = careerRoleId ? { career_role_id: careerRoleId } : {};
    const res = await apiClient.get('/skills/graph', { params });
    return res.data?.data;
  },

  /**
   * Retrieves all skills from catalog with pagination and search
   */
  getAllSkills: async (params = {}) => {
    const res = await apiClient.get('/skills', { params });
    return res.data?.data;
  },

  /**
   * Retrieves all canonical career roles for target role selector
   */
  getCareersList: async () => {
    const res = await apiClient.get('/careers?limit=25');
    return res.data?.data?.careers || [];
  },

  /**
   * Sets student's active target career role
   */
  selectTargetRole: async (careerRoleId) => {
    const res = await apiClient.post('/career/select', {
      career_role_id: careerRoleId,
    });
    return res.data?.data;
  },
};
