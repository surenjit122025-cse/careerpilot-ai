import { apiClient } from './api';

export const profileService = {
  // Fetch public shareable student portfolio (no auth required)
  getPublicPortfolio: async (profileId) => {
    const res = await apiClient.get(`/profile/public/${profileId}`);
    return res.data?.data;
  },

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

  // Upload or replace profile picture
  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    const res = await apiClient.post('/profile/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data?.data;
  },

  // Remove profile picture
  removeAvatar: async () => {
    const res = await apiClient.delete('/profile/avatar');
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
