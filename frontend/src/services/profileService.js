import { apiClient } from './api';

export const profileService = {
  // Fetch current student profile with skills
  getProfile: async () => {
    const res = await apiClient.get('/profile');
    return res.data?.data;
  },

  // Update profile details
  updateProfile: async (profileData) => {
    const res = await apiClient.put('/profile', profileData);
    return res.data?.data;
  },

  // Add a skill to student's profile
  addSkill: async ({ skillId, proficiencyLevel }) => {
    const res = await apiClient.post('/profile/skills', { skillId, proficiencyLevel });
    return res.data?.data;
  },

  // Update proficiency of an existing student skill
  updateSkill: async (studentSkillId, proficiencyLevel) => {
    const res = await apiClient.put(`/profile/skills/${studentSkillId}`, { proficiencyLevel });
    return res.data?.data;
  },

  // Remove a skill from student profile
  deleteSkill: async (studentSkillId) => {
    const res = await apiClient.delete(`/profile/skills/${studentSkillId}`);
    return res.data?.data;
  },

  // Fetch canonical skills taxonomy
  getTaxonomySkills: async (search = '', limit = 100) => {
    const res = await apiClient.get('/skills', {
      params: { search, limit },
    });
    return res.data?.data?.skills || [];
  },

  // Fetch canonical career roles
  getCareerRoles: async () => {
    const res = await apiClient.get('/careers');
    return res.data?.data?.roles || [];
  },
};
