import * as jobService from '../services/jobService.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const listJobs = async (req, res, next) => {
  try {
    const studentUserId = req.user?.role === 'STUDENT' ? req.user.id : null;
    const {
      page = 1,
      limit = 9,
      search,
      q,
      role,
      location,
      experience,
      workMode,
      company,
      skills,
      sort,
    } = req.query;

    const filters = {
      search: search || q,
      role,
      location,
      experience,
      workMode,
      company,
      skills,
      sort,
    };

    const data = await jobService.getJobs(studentUserId, filters, { page, limit });
    return sendSuccess(res, 'Jobs retrieved successfully', data, 200);
  } catch (error) {
    next(error);
  }
};

export const getJobById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Job ID is required', 'VALIDATION_ERROR', 400);
    }
    const studentUserId = req.user?.role === 'STUDENT' ? req.user.id : null;
    const job = await jobService.getJobById(id, studentUserId);
    return sendSuccess(res, 'Job details retrieved successfully', job, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const matchJob = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Job ID is required', 'VALIDATION_ERROR', 400);
    }
    if (req.user?.role !== 'STUDENT') {
      return sendError(res, 'Only students can evaluate job matching', 'FORBIDDEN', 403);
    }
    const match = await jobService.computeJobMatchForStudent(req.user.id, id);
    return sendSuccess(res, 'Job match calculated successfully', match, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const getRecommendedJobs = async (req, res, next) => {
  try {
    if (req.user?.role !== 'STUDENT') {
      return sendError(res, 'Only students can view personalized recommendations', 'FORBIDDEN', 403);
    }
    const limit = parseInt(req.query.limit || 6, 10);
    const recommended = await jobService.getRecommendedJobs(req.user.id, limit);
    return sendSuccess(res, 'Recommended jobs retrieved successfully', recommended, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const createJob = async (req, res, next) => {
  try {
    if (req.user?.role !== 'RECRUITER' && req.user?.role !== 'ADMIN') {
      return sendError(res, 'Only recruiters and administrators can create jobs', 'FORBIDDEN', 403);
    }
    const newJob = await jobService.createJob(req.user.id, req.body);
    return sendSuccess(res, 'Job created successfully', newJob, 201);
  } catch (error) {
    if (error.statusCode === 400 || error.message.includes('Missing required')) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
};
