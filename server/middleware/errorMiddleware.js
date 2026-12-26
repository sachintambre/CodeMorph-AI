const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (error, req, res, next) => {
  if (error.code === "AI_QUOTA_EXCEEDED") {
    return res.status(503).json({
      success: false,
      code: "AI_QUOTA_EXCEEDED",
      message:
        "AI service credits are currently unavailable. Please try again later.",
    });
  }

  if (error.code === "AI_SERVICE_UNAVAILABLE") {
    return res.status(503).json({
      success: false,
      code: "AI_SERVICE_UNAVAILABLE",
      message: "AI service is not configured. Please try again later.",
    });
  }

  const statusCode = res.statusCode >= 400 ? res.statusCode : 500;

  return res.status(statusCode).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? statusCode === 500
          ? "Internal server error."
          : error.message
        : error.message,
    ...(process.env.NODE_ENV === "development" && {
      stack: error.stack,
    }),
  });
};

module.exports = {
  notFound,
  errorHandler,
};
