import * as assessmentService from '../services/assessmentService.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getAvailableAssessments = async (req, res, next) => {
  try {
    const data = await assessmentService.getAvailableAssessments(req.user.id);
    return sendSuccess(res, 'Available assessments retrieved', data);
  } catch (error) {
    next(error);
  }
};

export const startAssessment = async (req, res, next) => {
  try {
    const { skill_id, skill_name, initial_difficulty } = req.body;
    if (!skill_id && !skill_name) {
      return sendError(res, 'Either skill_id or skill_name must be provided', 'VALIDATION_ERROR', 400);
    }
    const result = await assessmentService.startAssessment(req.user.id, {
      skill_id,
      skill_name,
      initial_difficulty,
    });
    return sendSuccess(res, 'Assessment started', {
      ...result,
      first_question: result.question,
    });
  } catch (error) {
    next(error);
  }
};

export const submitAnswer = async (req, res, next) => {
  try {
    const { assessment_id, question_id, user_answer, answer, time_spent_seconds } = req.body;
    const finalAnswer = user_answer !== undefined ? user_answer : answer;

    if (!assessment_id) {
      return sendError(res, 'assessment_id is required', 'VALIDATION_ERROR', 400);
    }
    if (!question_id) {
      return sendError(res, 'question_id is required', 'VALIDATION_ERROR', 400);
    }

    const result = await assessmentService.submitAnswer(req.user.id, {
      assessment_id,
      question_id,
      user_answer: finalAnswer,
      time_spent_seconds,
    });

    return sendSuccess(res, 'Answer evaluated', result);
  } catch (error) {
    next(error);
  }
};

export const getNextQuestion = async (req, res, next) => {
  try {
    const { assessment_id } = req.body;
    if (!assessment_id) {
      return sendError(res, 'assessment_id is required', 'VALIDATION_ERROR', 400);
    }

    const result = await assessmentService.getNextAdaptiveQuestion(req.user.id, {
      assessment_id,
    });

    return sendSuccess(res, 'Next question retrieved', result);
  } catch (error) {
    next(error);
  }
};

export const completeAssessment = async (req, res, next) => {
  try {
    const { assessment_id, time_taken_seconds } = req.body;
    if (!assessment_id) {
      return sendError(res, 'assessment_id is required', 'VALIDATION_ERROR', 400);
    }

    const result = await assessmentService.completeAssessment(req.user.id, {
      assessment_id,
      time_taken_seconds,
    });

    return sendSuccess(res, 'Assessment completed', result);
  } catch (error) {
    next(error);
  }
};

export const getAssessmentHistory = async (req, res, next) => {
  try {
    const data = await assessmentService.getAssessmentHistory(req.user.id);
    return sendSuccess(res, 'Assessment history retrieved', data);
  } catch (error) {
    next(error);
  }
};

export const getAssessmentById = async (req, res, next) => {
  try {
    const data = await assessmentService.getAssessmentById(req.user.id, req.params.id);
    return sendSuccess(res, 'Assessment details retrieved', data);
  } catch (error) {
    next(error);
  }
};
