import * as aiAssistantService from '../services/aiAssistantService.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getContextSummary = async (req, res, next) => {
  try {
    const context = await aiAssistantService.getStudentFullCareerContext(req.user.id);
    return sendSuccess(res, 'Student career context retrieved successfully', context, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const createConversation = async (req, res, next) => {
  try {
    const conv = await aiAssistantService.createConversation(req.user.id, req.body || {});
    return sendSuccess(res, 'Conversation created successfully', conv, 201);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const getConversations = async (req, res, next) => {
  try {
    const list = await aiAssistantService.getConversations(req.user.id);
    return sendSuccess(res, 'Conversations retrieved successfully', list, 200);
  } catch (error) {
    next(error);
  }
};

export const getConversationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Conversation ID is required', 'VALIDATION_ERROR', 400);
    }
    const conv = await aiAssistantService.getConversationById(req.user.id, id);
    return sendSuccess(res, 'Conversation retrieved successfully', conv, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Conversation ID is required', 'VALIDATION_ERROR', 400);
    }
    const result = await aiAssistantService.sendMessage(req.user.id, id, req.body || {});
    return sendSuccess(res, 'Message processed and response generated', result, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    if (error.statusCode === 400 || error.message.includes('required')) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
};

export const deleteConversation = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, 'Conversation ID is required', 'VALIDATION_ERROR', 400);
    }
    const result = await aiAssistantService.deleteConversation(req.user.id, id);
    return sendSuccess(res, result.message, null, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const tailorApplication = async (req, res, next) => {
  try {
    const result = await aiAssistantService.tailorJobApplication(req.user.id, req.body || {});
    return sendSuccess(res, 'Tailored job application content generated', result, 200);
  } catch (error) {
    if (error.statusCode === 400 || error.message.includes('required')) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};

export const getJobPrepBrief = async (req, res, next) => {
  try {
    const result = await aiAssistantService.generateJobPrepBrief(req.user.id, req.body || {});
    return sendSuccess(res, 'AI role prep brief generated', result, 200);
  } catch (error) {
    if (error.statusCode === 404 || error.message.includes('not found')) {
      return sendError(res, error.message, 'NOT_FOUND', 404);
    }
    next(error);
  }
};
