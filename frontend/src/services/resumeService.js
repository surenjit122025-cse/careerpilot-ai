import { apiClient } from './api';

export const resumeService = {
  /**
   * Uploads resume file (PDF or DOCX) with upload progress tracking
   */
  uploadResume: async (file, onProgress) => {
    const formData = new FormData();
    formData.append('resume', file);

    const res = await apiClient.post('/resume/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    });

    return res.data?.data;
  },

  /**
   * Fetches all resumes for the authenticated student
   */
  getResumes: async () => {
    const res = await apiClient.get('/resume');
    return res.data?.data || [];
  },

  /**
   * Fetches single resume by ID with full parsed analysis
   */
  getResumeById: async (id) => {
    const res = await apiClient.get(`/resume/${id}`);
    return res.data?.data;
  },

  /**
   * Deletes a resume by ID
   */
  deleteResume: async (id) => {
    const res = await apiClient.delete(`/resume/${id}`);
    return res.data?.data;
  },

  /**
   * Re-parses an existing uploaded resume
   */
  reparseResume: async (id) => {
    const res = await apiClient.post('/resume/parse', { id });
    return res.data?.data;
  },

  /**
   * Triggers AI Multi-Dimensional Analysis & ATS Scoring
   */
  analyzeResume: async (id) => {
    const res = await apiClient.post('/resume/analyze', { id });
    return res.data?.data;
  },

  /**
   * Retrieves previously computed AI analysis & breakdown
   */
  getResumeAnalysis: async (id) => {
    const res = await apiClient.get(`/resume/${id}/analysis`);
    return res.data?.data;
  },

  /**
   * Enhances statement wording without inventing facts
   */
  improveResumeText: async (text, section = 'experience') => {
    const res = await apiClient.post('/resume/improve', { text, section });
    return res.data?.data;
  },

  /**
   * Tailors summary and suggests ATS keywords for a target role / JD
   */
  tailorResume: async (payload) => {
    const res = await apiClient.post('/resume/tailor', payload);
    return res.data?.data;
  },
};
