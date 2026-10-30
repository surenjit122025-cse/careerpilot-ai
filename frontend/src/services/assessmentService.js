import { apiClient } from './api';

export const assessmentService = {
  /**
   * Retrieves available skill assessments with student status
   */
  getAvailableAssessments: async () => {
    const res = await apiClient.get('/assessment/available');
    return res.data?.data;
  },

  /**
   * Starts a skill assessment session
   */
  startAssessment: async ({ skill_id, skill_name, initial_difficulty = 'Medium' }) => {
    const res = await apiClient.post('/assessment/start', {
      skill_id,
      skill_name,
      initial_difficulty,
    });
    return res.data?.data;
  },

  /**
   * Evaluates submitted answer
   */
  submitAnswer: async ({ assessment_id, question_id, user_answer, time_spent_seconds = 0 }) => {
    const res = await apiClient.post('/assessment/submit', {
      assessment_id,
      question_id,
      user_answer,
      time_spent_seconds,
    });
    return res.data?.data;
  },

  /**
   * Retrieves next adaptive question based on performance
   */
  getNextQuestion: async ({ assessment_id }) => {
    const res = await apiClient.post('/assessment/next', { assessment_id });
    return res.data?.data;
  },

  /**
   * Concludes assessment and awards verified proficiency level
   */
  completeAssessment: async ({ assessment_id, time_taken_seconds = 0 }) => {
    const res = await apiClient.post('/assessment/complete', {
      assessment_id,
      time_taken_seconds,
    });
    return res.data?.data;
  },

  /**
   * Retrieves student's attempt history
   */
  getAssessmentHistory: async () => {
    const res = await apiClient.get('/assessment/history');
    return res.data?.data;
  },

  /**
   * Retrieves single assessment record with question breakdown
   */
  getAssessmentById: async (assessmentId) => {
    const res = await apiClient.get(`/assessment/${assessmentId}`);
    return res.data?.data;
  },
};
