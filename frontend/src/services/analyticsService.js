import { apiClient } from './api';

export const analyticsService = {
  /**
   * Retrieves aggregated career analytics across all 8 dimensions
   */
  getStudentAnalytics: async (includeBenchmark = true) => {
    const res = await apiClient.get(`/analytics?includeBenchmark=${includeBenchmark}`);
    return res.data?.data;
  },

  /**
   * Records a career readiness snapshot
   */
  recordSnapshot: async (data) => {
    const res = await apiClient.post('/analytics/snapshot', data);
    return res.data?.data;
  },
};
