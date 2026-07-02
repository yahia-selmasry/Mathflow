const jwt = require('jsonwebtoken');
const env = require('../config/env');

function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email },
    env.JWT_SECRET,
    { expiresIn: `${env.JWT_EXPIRE_DAYS}d` }
  );
}

module.exports = { signToken };
