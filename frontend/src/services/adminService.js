import { apiClient } from './api';

export const adminService = {
  /**
   * Retrieves dashboard KPI metrics and analytics chart datasets
   */
  getDashboardMetrics: async () => {
    const res = await apiClient.get('/admin/dashboard');
    return res.data?.data;
  },

  // --- Users ---
  getUsers: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.role && params.role !== 'all') query.append('role', params.role);
    if (params.status && params.status !== 'all') query.append('status', params.status);
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);

    const res = await apiClient.get(`/admin/users?${query.toString()}`);
    return res.data?.data || { users: [], total: 0 };
  },

  getUserById: async (id) => {
    const res = await apiClient.get(`/admin/users/${id}`);
    return res.data?.data;
  },

  updateUser: async (id, data) => {
    const res = await apiClient.put(`/admin/users/${id}`, data);
    return res.data?.data;
  },

  deleteUser: async (id) => {
    const res = await apiClient.delete(`/admin/users/${id}`);
    return res.data?.data;
  },

  // --- Recruiters ---
  getRecruiters: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.verified && params.verified !== 'all') query.append('verified', params.verified);

    const res = await apiClient.get(`/admin/recruiters?${query.toString()}`);
    return res.data?.data || { recruiters: [], total: 0 };
  },

  verifyRecruiter: async (id, data) => {
    const res = await apiClient.put(`/admin/recruiters/${id}/verify`, data);
    return res.data?.data;
  },

  // --- Companies ---
  getCompanies: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);

    const res = await apiClient.get(`/admin/companies?${query.toString()}`);
    return res.data?.data || { companies: [], total: 0 };
  },

  createCompany: async (data) => {
    const res = await apiClient.post('/admin/companies', data);
    return res.data?.data;
  },

  updateCompany: async (id, data) => {
    const res = await apiClient.put(`/admin/companies/${id}`, data);
    return res.data?.data;
  },

  deleteCompany: async (id) => {
    const res = await apiClient.delete(`/admin/companies/${id}`);
    return res.data?.data;
  },

  // --- Jobs ---
  getJobs: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.status && params.status !== 'all') query.append('status', params.status);

    const res = await apiClient.get(`/admin/jobs?${query.toString()}`);
    return res.data?.data || { jobs: [], total: 0 };
  },

  updateJobStatus: async (id, data) => {
    const res = await apiClient.put(`/admin/jobs/${id}/status`, data);
    return res.data?.data;
  },

  deleteJob: async (id) => {
    const res = await apiClient.delete(`/admin/jobs/${id}`);
    return res.data?.data;
  },

  // --- Skills Taxonomy ---
  getSkills: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.category && params.category !== 'all') query.append('category', params.category);

    const res = await apiClient.get(`/admin/skills?${query.toString()}`);
    return res.data?.data || { skills: [], total: 0 };
  },

  createSkill: async (data) => {
    const res = await apiClient.post('/admin/skills', data);
    return res.data?.data;
  },

  updateSkill: async (id, data) => {
    const res = await apiClient.put(`/admin/skills/${id}`, data);
    return res.data?.data;
  },

  deleteSkill: async (id) => {
    const res = await apiClient.delete(`/admin/skills/${id}`);
    return res.data?.data;
  },

  // --- Career Roles Taxonomy ---
  getCareerRoles: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);

    const res = await apiClient.get(`/admin/careers?${query.toString()}`);
    return res.data?.data || { career_roles: [], total: 0 };
  },

  createCareerRole: async (data) => {
    const res = await apiClient.post('/admin/careers', data);
    return res.data?.data;
  },

  updateCareerRole: async (id, data) => {
    const res = await apiClient.put(`/admin/careers/${id}`, data);
    return res.data?.data;
  },

  deleteCareerRole: async (id) => {
    const res = await apiClient.delete(`/admin/careers/${id}`);
    return res.data?.data;
  },

  // --- Assessments ---
  getAssessments: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.skill && params.skill !== 'all') query.append('skill', params.skill);
    if (params.passed && params.passed !== 'all') query.append('passed', params.passed);

    const res = await apiClient.get(`/admin/assessments?${query.toString()}`);
    return res.data?.data || { assessments: [], total: 0 };
  },

  invalidateAssessment: async (id) => {
    const res = await apiClient.delete(`/admin/assessments/${id}`);
    return res.data?.data;
  },

  // --- Projects ---
  getProjects: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.difficulty && params.difficulty !== 'all') query.append('difficulty', params.difficulty);

    const res = await apiClient.get(`/admin/projects?${query.toString()}`);
    return res.data?.data || { projects: [], total: 0 };
  },

  createProjectTemplate: async (data) => {
    const res = await apiClient.post('/admin/projects', data);
    return res.data?.data;
  },

  deleteProject: async (id) => {
    const res = await apiClient.delete(`/admin/projects/${id}`);
    return res.data?.data;
  },

  // --- Content Moderation ---
  getModerationQueue: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'all') query.append('status', params.status);
    if (params.entity_type && params.entity_type !== 'all') query.append('entity_type', params.entity_type);

    const res = await apiClient.get(`/admin/moderation?${query.toString()}`);
    return res.data?.data || { items: [], total: 0, pending_count: 0 };
  },

  createModerationReport: async (data) => {
    const res = await apiClient.post('/admin/moderation', data);
    return res.data?.data;
  },

  resolveModerationItem: async (id, data) => {
    const res = await apiClient.put(`/admin/moderation/${id}`, data);
    return res.data?.data;
  },
};
