import * as recruiterService from '../services/recruiterService.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { broadcastToRole } from '../services/websocketService.js';

export const getDashboard = async (req, res, next) => {
  try {
    const data = await recruiterService.getDashboardMetrics(req.user.id);
    return sendSuccess(res, 'Recruiter dashboard metrics retrieved', data, 200);
  } catch (error) {
    if (error.statusCode === 403) {
      return sendError(res, error.message, 'FORBIDDEN', 403);
    }
    next(error);
  }
};

export const getJobs = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const data = await recruiterService.getRecruiterJobs(req.user.id, { status, search });
    return sendSuccess(res, 'Recruiter jobs retrieved', data, 200);
  } catch (error) {
    next(error);
  }
};

export const getJobById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await recruiterService.getRecruiterJobById(req.user.id, id);
    return sendSuccess(res, 'Job requisition details retrieved', data, 200);
  } catch (error) {
    if (error.statusCode === 404) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const createJob = async (req, res, next) => {
  try {
    const data = await recruiterService.createRecruiterJob(req.user.id, req.body || {});
    return sendSuccess(res, 'Job requisition created successfully', data, 201);
  } catch (error) {
    if (error.statusCode === 400 || error.message.includes('required')) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
};

export const updateJob = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await recruiterService.updateRecruiterJob(req.user.id, id, req.body || {});
    return sendSuccess(res, 'Job requisition updated successfully', data, 200);
  } catch (error) {
    if (error.statusCode === 404) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const deleteJob = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await recruiterService.deleteRecruiterJob(req.user.id, id);
    return sendSuccess(res, result.message, null, 200);
  } catch (error) {
    if (error.statusCode === 404) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const getApplications = async (req, res, next) => {
  try {
    const { job_id, status, search } = req.query;
    const data = await recruiterService.getRecruiterApplications(req.user.id, { job_id, status, search });
    return sendSuccess(res, 'Recruiter applications retrieved', data, 200);
  } catch (error) {
    next(error);
  }
};

export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await recruiterService.updateApplicationStatus(req.user.id, id, req.body || {});
    try {
      broadcastToRole('RECRUITER', 'applicant:status_change', data);
    } catch {}
    return sendSuccess(res, 'Application status updated successfully', data, 200);
  } catch (error) {
    if (error.statusCode === 404) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    if (error.statusCode === 400 || error.message.includes('Invalid status')) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
};

export const getRankedCandidates = async (req, res, next) => {
  try {
    const { job_id, search, min_score, experience_level, limit, page } = req.query;
    const data = await recruiterService.getRankedCandidates(req.user.id, {
      job_id,
      search,
      min_score,
      experience_level,
      limit,
      page,
    });
    return sendSuccess(res, 'Ranked candidates retrieved successfully', data, 200);
  } catch (error) {
    next(error);
  }
};

export const getCandidateDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { job_id } = req.query;
    const data = await recruiterService.getCandidateDetails(req.user.id, id, { job_id });
    return sendSuccess(res, 'Candidate details retrieved successfully', data, 200);
  } catch (error) {
    if (error.statusCode === 404) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const getCompany = async (req, res, next) => {
  try {
    const data = await recruiterService.getCompanyProfile(req.user.id);
    return sendSuccess(res, 'Company profile retrieved', data, 200);
  } catch (error) {
    next(error);
  }
};

export const updateCompany = async (req, res, next) => {
  try {
    const data = await recruiterService.updateCompanyProfile(req.user.id, req.body || {});
    return sendSuccess(res, 'Company profile updated successfully', data, 200);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const data = await recruiterService.updateRecruiterProfile(req.user.id, req.body || {});
    return sendSuccess(res, 'Recruiter profile updated successfully', data, 200);
  } catch (error) {
    next(error);
  }
};
