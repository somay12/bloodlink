const errorHandler = (err, req, res, next) => {
  const statusCode =
    err.statusCode ||
    err.status ||
    (err.code === 11000 ? 409 : null) ||
    (err.name === 'ValidationError' || err.name === 'CastError' ? 400 : null) ||
    (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  const message = err.message || 'Internal Server Error';

  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    data: null,
    message,
  });
};

export default errorHandler;
