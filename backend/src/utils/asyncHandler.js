// Wraps async route handlers so rejected promises are forwarded to
// Express's centralized error-handling middleware instead of crashing
// the process or requiring try/catch boilerplate in every controller.
function asyncHandler(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
