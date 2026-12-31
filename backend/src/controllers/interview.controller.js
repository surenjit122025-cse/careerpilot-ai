import * as interviewService from '../services/interviewService.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const startInterview = async (req, res, next) => {
  try {
    const session = await interviewService.startInterview(req.user.id, req.body || {});
    return sendSuccess(res, 'Mock interview session initiated successfully', session, 201);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    if (error.statusCode === 400 || error.message.includes('Invalid')) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
};

export const submitAnswer = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Interview ID is required', 'VALIDATION_ERROR', 400);
    }
    const result = await interviewService.submitAnswer(req.user.id, id, req.body || {});
    return sendSuccess(res, 'Answer evaluated and recorded successfully', result, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    if (error.statusCode === 400 || error.message.includes('already completed') || error.message.includes('already')) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
};

export const completeInterview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Interview ID is required', 'VALIDATION_ERROR', 400);
    }
    const report = await interviewService.completeInterview(req.user.id, id);
    return sendSuccess(res, 'Mock interview completed and final report synthesized', report, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const getInterviewById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Interview ID is required', 'VALIDATION_ERROR', 400);
    }
    const interview = await interviewService.getInterviewById(req.user.id, id);
    return sendSuccess(res, 'Mock interview details retrieved successfully', interview, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const getInterviewHistory = async (req, res, next) => {
  try {
    const data = await interviewService.getInterviewHistory(req.user.id);
    return sendSuccess(res, 'Interview history and analytics retrieved successfully', data, 200);
  } catch (error) {
    next(error);
  }
};

export const deleteInterview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Interview ID is required', 'VALIDATION_ERROR', 400);
    }
    const result = await interviewService.deleteInterview(req.user.id, id);
    return sendSuccess(res, result.message, null, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const reviewCode = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Interview ID is required', 'VALIDATION_ERROR', 400);
    }
    const review = await interviewService.reviewInterviewCode(req.user.id, id, req.body || {});
    return sendSuccess(res, 'Code scratchpad reviewed successfully', review, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    if (error.statusCode === 400) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
};
