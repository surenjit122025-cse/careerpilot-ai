import { sendError } from '../utils/response.js';

export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const errorMessages = error.details.map(detail => detail.message);
      return sendError(res, errorMessages.join(', '), 'VALIDATION_ERROR', 400);
    }
    next();
  };
};
