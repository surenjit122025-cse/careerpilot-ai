import * as applicationService from '../services/applicationService.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { broadcastToRole } from '../services/websocketService.js';

export const createApplication = async (req, res, next) => {
  try {
    const application = await applicationService.createApplication(req.user.id, req.body);
    try {
      broadcastToRole('RECRUITER', 'applicant:new', application);
    } catch {}
    return sendSuccess(res, 'Job application recorded successfully', application, 201);
  } catch (error) {
    if (error.statusCode === 400 || error.message.includes('required') || error.message.includes('Invalid status')) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
};

export const getApplications = async (req, res, next) => {
  try {
    const { search, q, status, company, sort } = req.query;
    const filters = {
      search: search || q,
      status,
      company,
      sort,
    };
    const data = await applicationService.getApplications(req.user.id, filters);
    return sendSuccess(res, 'Job applications retrieved successfully', data, 200);
  } catch (error) {
    next(error);
  }
};

export const getApplicationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Application ID is required', 'VALIDATION_ERROR', 400);
    }
    const application = await applicationService.getApplicationById(req.user.id, id);
    return sendSuccess(res, 'Job application details retrieved', application, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const updateApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Application ID is required', 'VALIDATION_ERROR', 400);
    }
    const updated = await applicationService.updateApplication(req.user.id, id, req.body);
    try {
      broadcastToRole('RECRUITER', 'applicant:status_change', updated);
    } catch {}
    return sendSuccess(res, 'Job application updated successfully', updated, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    if (error.statusCode === 400 || error.message.includes('Invalid status')) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
};

export const deleteApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Application ID is required', 'VALIDATION_ERROR', 400);
    }
    const result = await applicationService.deleteApplication(req.user.id, id);
    return sendSuccess(res, 'Job application deleted successfully', result, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const getStatistics = async (req, res, next) => {
  try {
    const stats = await applicationService.getApplicationStats(req.user.id);
    return sendSuccess(res, 'Application pipeline statistics retrieved', stats, 200);
  } catch (error) {
    next(error);
  }
};
