const buildBody = (statusCode, message, content) => ({
  statusCode,
  message,
  content,
  dateTime: new Date().toISOString(),
});

export const sendSuccess = (res, statusCode, message, content) => {
  res.status(statusCode).json(buildBody(statusCode, message, content));
};

export const sendError = (res, statusCode, message, errors) => {
  res.status(statusCode).json({ ...buildBody(statusCode, message, null), ...(errors && { errors }) });
};
