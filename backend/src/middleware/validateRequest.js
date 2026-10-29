import { sendError } from '../utils/response.js';

/**
 * Validates request body using a Joi schema.
 * Replaces req.body with the sanitized/stripped value on success.
 */
export const validateRequest = (schema) => {
  return (req, res, next) => {
    const dataToValidate = req.body || {};
    const { error, value } = schema.validate(dataToValidate, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((d) => d.message).join(', ');
      return sendError(res, details, 'VALIDATION_ERROR', 400);
    }

    req.body = value;
    next();
  };
};

export const validatePagination = (req, res, next) => {
  const page = parseInt(req.query?.page, 10);
  const limit = parseInt(req.query?.limit, 10);

  if (req.query?.page !== undefined && (isNaN(page) || page < 1)) {
    return sendError(res, "Query parameter 'page' must be a positive integer.", 'VALIDATION_ERROR', 400);
  }

  if (req.query?.limit !== undefined && (isNaN(limit) || limit < 1 || limit > 100)) {
    return sendError(res, "Query parameter 'limit' must be an integer between 1 and 100.", 'VALIDATION_ERROR', 400);
  }

  req.pagination = {
    page: page || 1,
    limit: limit || 20,
    offset: ((page || 1) - 1) * (limit || 20),
  };

  next();
};

export const validateCareerId = (req, res, next) => {
  const { id } = req.params;
  if (!id || typeof id !== 'string' || id.trim().length === 0) {
    return sendError(res, "Parameter 'id' is required.", 'VALIDATION_ERROR', 400);
  }
  next();
};
