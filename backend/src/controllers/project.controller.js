import * as projectService from '../services/projectService.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getProjects = async (req, res, next) => {
  try {
    const data = await projectService.getProjects(req.user.id);
    return sendSuccess(res, 'Projects retrieved successfully', data.projects, 200);
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Project ID is required', 'VALIDATION_ERROR', 400);
    }
    const project = await projectService.getProjectById(req.user.id, id);
    return sendSuccess(res, 'Project blueprint retrieved', project, 200);
  } catch (error) {
    if (error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const recommendProjects = async (req, res, next) => {
  try {
    const result = await projectService.recommendProjects(req.user.id, req.body || {});
    return sendSuccess(res, 'AI project recommendations generated successfully', result.projects, 200);
  } catch (error) {
    next(error);
  }
};

export const generateProjectBlueprint = async (req, res, next) => {
  try {
    const created = await projectService.generateCustomProjectBlueprint(req.user.id, req.body || {});
    return sendSuccess(res, 'Custom AI project blueprint generated successfully', created, 201);
  } catch (error) {
    if (error.message.includes('Please enter a topic')) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
};

export const updateProjectStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, github_url, live_demo_url } = req.body;
    if (!id) {
      return sendError(res, 'Project ID is required', 'VALIDATION_ERROR', 400);
    }
    const updated = await projectService.updateProjectStatus(req.user.id, id, {
      status,
      github_url,
      live_demo_url,
    });
    return sendSuccess(res, 'Project status updated successfully', updated, 200);
  } catch (error) {
    if (error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    if (error.message.includes('Invalid status')) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
};
