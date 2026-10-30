import { apiClient } from './api';

export const recruiterService = {
  /**
   * Retrieves recruiter dashboard metrics: active jobs, applications, shortlisted, interviews, offers
   */
  getDashboard: async () => {
    const res = await apiClient.get('/recruiter/dashboard');
    return res.data?.data;
  },

  /**
   * Retrieves recruiter's posted jobs
   */
  getJobs: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'all') query.append('status', params.status);
    if (params.search) query.append('search', params.search);
    const res = await apiClient.get(`/recruiter/jobs?${query.toString()}`);
    return res.data?.data || [];
  },

  /**
   * Retrieves single job details
   */
  getJobById: async (jobId) => {
    const res = await apiClient.get(`/recruiter/jobs/${jobId}`);
    return res.data?.data;
  },

  /**
   * Creates a new job requisition
   */
  createJob: async (jobData) => {
    const res = await apiClient.post('/recruiter/jobs', jobData);
    return res.data?.data;
  },

  /**
   * Updates an existing job requisition
   */
  updateJob: async (jobId, jobData) => {
    const res = await apiClient.put(`/recruiter/jobs/${jobId}`, jobData);
    return res.data?.data;
  },

  /**
   * Deletes a job requisition
   */
  deleteJob: async (jobId) => {
    const res = await apiClient.delete(`/recruiter/jobs/${jobId}`);
    return res.data?.data;
  },

  /**
   * Retrieves applications for recruiter's jobs
   */
  getApplications: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.job_id && params.job_id !== 'all') query.append('job_id', params.job_id);
    if (params.status && params.status !== 'all') query.append('status', params.status);
    if (params.search) query.append('search', params.search);
    const res = await apiClient.get(`/recruiter/applications?${query.toString()}`);
    return res.data?.data || [];
  },

  /**
   * Updates candidate application status (e.g. SHORTLISTED, INTERVIEW, OFFER, REJECTED)
   */
  updateApplicationStatus: async (applicationId, data) => {
    const res = await apiClient.put(`/recruiter/applications/${applicationId}/status`, data);
    return res.data?.data;
  },

  /**
   * Retrieves fair, job-relevant ranked candidates
   */
  getRankedCandidates: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.job_id) query.append('job_id', params.job_id);
    if (params.search) query.append('search', params.search);
    if (params.min_score) query.append('min_score', params.min_score);
    if (params.experience_level && params.experience_level !== 'all') query.append('experience_level', params.experience_level);
    if (params.limit) query.append('limit', params.limit);
    if (params.page) query.append('page', params.page);

    const res = await apiClient.get(`/recruiter/candidates?${query.toString()}`);
    return res.data?.data || { candidates: [], total: 0 };
  },

  /**
   * Retrieves single candidate comprehensive details & qualification breakdown
   */
  getCandidateDetails: async (candidateId, jobId = null) => {
    const query = jobId ? `?job_id=${jobId}` : '';
    const res = await apiClient.get(`/recruiter/candidates/${candidateId}${query}`);
    return res.data?.data;
  },

  /**
   * Retrieves company profile
   */
  getCompany: async () => {
    const res = await apiClient.get('/recruiter/company');
    return res.data?.data;
  },

  /**
   * Updates company profile
   */
  updateCompany: async (companyData) => {
    const res = await apiClient.put('/recruiter/company', companyData);
    return res.data?.data;
  },

  /**
   * Updates recruiter profile
   */
  updateProfile: async (profileData) => {
    const res = await apiClient.put('/recruiter/profile', profileData);
    return res.data?.data;
  },
};
