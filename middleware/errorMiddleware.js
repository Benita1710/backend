// middleware/errorMiddleware.js
const errorMiddleware = (err, req, res, next) => {
  console.error(err.stack);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    status: 'error',
    message: err.message || 'Internal Server Error',
    // in dev mode you might want stack:
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });
};

module.exports = errorMiddleware;
