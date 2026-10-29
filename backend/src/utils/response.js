export const sendSuccess = (res, message, data = {}, statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

export const sendError = (res, message, errorCode = 'INTERNAL_ERROR', statusCode = 500) => {
  res.status(statusCode).json({
    success: false,
    message,
    errorCode
  });
};
