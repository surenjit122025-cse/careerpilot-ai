export const validatePagination = (req, res, next) => {
  const page = parseInt(req.query.page, 10);
  const limit = parseInt(req.query.limit, 10);

  if (req.query.page !== undefined && (isNaN(page) || page < 1)) {
    const error = new Error("Query parameter 'page' must be a positive integer.");
    error.statusCode = 400;
    error.errorCode = 'VALIDATION_ERROR';
    return next(error);
  }

  if (req.query.limit !== undefined && (isNaN(limit) || limit < 1 || limit > 100)) {
    const error = new Error("Query parameter 'limit' must be an integer between 1 and 100.");
    error.statusCode = 400;
    error.errorCode = 'VALIDATION_ERROR';
    return next(error);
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
    const error = new Error("Parameter 'id' is required.");
    error.statusCode = 400;
    error.errorCode = 'VALIDATION_ERROR';
    return next(error);
  }
  next();
};
