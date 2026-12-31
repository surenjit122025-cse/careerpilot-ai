import { apiClient } from './api';

export const assistantService = {
  /**
   * Retrieves the student's complete career context snapshot
   * (target career, readiness score, skills, gaps, roadmap, assessments, projects, interviews, pipeline)
   */
  getContextSummary: async () => {
    const res = await apiClient.get('/assistant/context');
    return res.data?.data;
  },

  /**
   * Retrieves all conversation threads for the student
   */
  getConversations: async () => {
    const res = await apiClient.get('/assistant/conversations');
    return res.data?.data || [];
  },

  /**
   * Creates a new conversation thread
   */
  createConversation: async (title = 'Career Advisory Chat') => {
    const res = await apiClient.post('/assistant/conversations', { title });
    return res.data?.data;
  },

  /**
   * Retrieves a single conversation by ID with all historical messages
   */
  getConversationById: async (conversationId) => {
    const res = await apiClient.get(`/assistant/conversations/${conversationId}`);
    return res.data?.data;
  },

  /**
   * Sends a user message to the assistant and receives the context-aware AI response
   */
  sendMessage: async (conversationId, message) => {
    const res = await apiClient.post(`/assistant/conversations/${conversationId}/messages`, { message });
    return res.data?.data;
  },

  /**
   * Deletes a conversation thread and its messages
   */
  deleteConversation: async (conversationId) => {
    const res = await apiClient.delete(`/assistant/conversations/${conversationId}`);
    return res.data?.data;
  },

  /**
   * Generates a tailored cover pitch, resume emphasis bullets, and prep tips for a job
   */
  tailorApplication: async (payload) => {
    const res = await apiClient.post('/assistant/tailor-application', payload);
    return res.data?.data;
  },

  /**
   * Generates an AI Role Prep Brief (topics, mock questions, ATS keywords) for a job
   */
  getJobPrepBrief: async (payload) => {
    const res = await apiClient.post('/assistant/job-prep', payload);
    return res.data?.data;
  },
};
