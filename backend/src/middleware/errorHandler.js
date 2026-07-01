const env = require('../config/env');

// Centralized error handler. Keeps error response shape consistent across
// the API and never leaks internals (stack traces, DB errors) in production.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const statusCode = err.isOperational ? err.statusCode : 500;
  const message = err.isOperational ? err.message : 'Internal server error';

  if (!err.isOperational && env.NODE_ENV !== 'test') {
    console.error(err);
  }

  const body = { error: { message } };
  if (err.details) body.error.details = err.details;
  if (env.NODE_ENV === 'development' && !err.isOperational) {
    body.error.stack = err.stack;
  }

  res.status(statusCode).json(body);
}

function notFoundHandler(req, res) {
  res.status(404).json({ error: { message: 'Route not found' } });
}

module.exports = { errorHandler, notFoundHandler };
