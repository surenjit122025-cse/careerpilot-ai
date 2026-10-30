import { sendSuccess } from '../utils/response.js';
import * as roadmapService from '../services/roadmapService.js';

/**
 * POST /api/roadmap/generate
 * Generates or regenerates a personalized learning roadmap based on student's skill gaps
 */
export const generateRoadmap = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const requestedRoleId = req.body?.career_role_id || null;

    const roadmap = await roadmapService.generatePersonalizedRoadmap(userId, requestedRoleId);

    return sendSuccess(res, 'Personalized learning roadmap generated successfully', roadmap, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/roadmap
 * Retrieves student's active learning roadmap (auto-generating if none exists)
 */
export const getActiveRoadmap = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const roadmap = await roadmapService.getActiveRoadmap(userId);

    return sendSuccess(res, 'Active learning roadmap retrieved successfully', roadmap);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/roadmap/:id
 * Retrieves specific roadmap by ID
 */
export const getRoadmapById = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const roadmapId = req.params.id;

    const roadmap = await roadmapService.getRoadmapById(userId, roadmapId);

    return sendSuccess(res, 'Learning roadmap retrieved successfully', roadmap);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/roadmap/items/:id
 * Updates roadmap item status (NOT_STARTED, IN_PROGRESS, COMPLETED) and recalculates career readiness
 */
export const updateRoadmapItemStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const itemId = req.params.id;
    const updateData = req.body;

    const result = await roadmapService.updateRoadmapItemStatus(userId, itemId, updateData);

    return sendSuccess(
      res,
      `Roadmap phase status updated to ${result.item.status}. Career readiness updated to ${result.career_readiness_score}%.`,
      result
    );
  } catch (error) {
    next(error);
  }
};
