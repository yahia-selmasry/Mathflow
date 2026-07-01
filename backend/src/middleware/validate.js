const AppError = require('../utils/AppError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_HOBBIES = [
  'gaming', 'sports', 'music', 'art', 'coding', 'anime', 'fitness', 'cooking',
];
const ALLOWED_GRADES = [9, 10];

function validateSignup(req, res, next) {
  const { email, password, grade, displayName, hobbyPreference } = req.body || {};
  const errors = [];

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
    errors.push('email must be a valid email address');
  }
  if (!password || typeof password !== 'string' || password.length < 8) {
    errors.push('password must be at least 8 characters');
  }
  const gradeNum = typeof grade === 'string' ? parseInt(grade, 10) : grade;
  if (!ALLOWED_GRADES.includes(gradeNum)) {
    errors.push('grade must be 9 or 10');
  }
  if (displayName !== undefined && displayName !== null && typeof displayName !== 'string') {
    errors.push('displayName must be a string');
  }
  if (!hobbyPreference || !ALLOWED_HOBBIES.includes(hobbyPreference)) {
    errors.push(`hobbyPreference must be one of: ${ALLOWED_HOBBIES.join(', ')}`);
  }

  if (errors.length) {
    return next(new AppError(400, 'Validation failed', errors));
  }

  req.body.grade = gradeNum;
  return next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body || {};
  const errors = [];

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
    errors.push('email must be a valid email address');
  }
  if (!password || typeof password !== 'string') {
    errors.push('password is required');
  }

  if (errors.length) {
    return next(new AppError(400, 'Validation failed', errors));
  }
  return next();
}

module.exports = { validateSignup, validateLogin, ALLOWED_HOBBIES, ALLOWED_GRADES };
