import { analyticsService } from '../services/analyticsService.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getStudentAnalytics = async (req, res, next) => {
  try {
    const { includeBenchmark = true } = req.query;
    const data = await analyticsService.getStudentAnalytics(req.user.id, {
      includeBenchmark: includeBenchmark !== 'false',
    });
    return sendSuccess(res, 'Student career analytics retrieved successfully', data, 200);
  } catch (error) {
    next(error);
  }
};

export const recordSnapshot = async (req, res, next) => {
  try {
    const { score, milestone, breakdown } = req.body;
    if (score === undefined || !milestone) {
      return sendError(res, 'Score and milestone are required', 'VALIDATION_ERROR', 400);
    }
    const record = await analyticsService.recordCareerReadinessSnapshot(req.user.id, {
      score,
      milestone,
      breakdown,
    });
    return sendSuccess(res, 'Career readiness snapshot recorded', record, 201);
  } catch (error) {
    next(error);
  }
};
