import { apiClient } from './api';

export const interviewService = {
  /**
   * Start a new mock interview session
   */
  startInterview: async (config) => {
    const res = await apiClient.post('/interviews/start', config);
    return res.data?.data;
  },

  /**
   * Submit student's answer to the active question and evaluate 7 rubric dimensions
   */
  submitAnswer: async (interviewId, data) => {
    const res = await apiClient.post(`/interviews/${interviewId}/answer`, data);
    return res.data?.data;
  },

  /**
   * Explicitly complete an interview and synthesize the final report
   */
  completeInterview: async (interviewId) => {
    const res = await apiClient.post(`/interviews/${interviewId}/complete`);
    return res.data?.data;
  },

  /**
   * Retrieve full details of an interview session, including questions, answers, and evaluations
   */
  getInterviewById: async (interviewId) => {
    const res = await apiClient.get(`/interviews/${interviewId}`);
    return res.data?.data;
  },

  /**
   * Retrieve student's past interview history and performance analytics
   */
  getInterviewHistory: async () => {
    const res = await apiClient.get('/interviews');
    return res.data?.data || { interviews: [], analytics: {} };
  },

  /**
   * Delete an interview session
   */
  deleteInterview: async (interviewId) => {
    const res = await apiClient.delete(`/interviews/${interviewId}`);
    return res.data?.data;
  },

  /**
   * Request AI code complexity & quality review for technical interview scratchpad
   */
  reviewCode: async (interviewId, payload) => {
    const res = await apiClient.post(`/interviews/${interviewId}/code-review`, payload);
    return res.data?.data;
  },
};
