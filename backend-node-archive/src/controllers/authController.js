const bcrypt = require('bcrypt');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/jwt');
const { serializeUser } = require('../utils/serializers');

const SALT_ROUNDS = 10;

const signup = asyncHandler(async (req, res) => {
  const { email, password, grade, displayName, hobbyPreference } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      displayName: displayName ?? null,
      grade,
      hobbyPreference,
    },
  });

  const token = signToken(user);
  res.status(201).json({ token, user: serializeUser(user) });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw new AppError(401, 'Invalid email or password');
  }

  const token = signToken(user);
  res.status(200).json({ token, user: serializeUser(user) });
});

// JWTs are stateless in this implementation; logout is a no-op on the
// server (the client discards the token). Endpoint exists to satisfy the
// API contract and gives a natural place to add token blocklisting later.
const logout = asyncHandler(async (req, res) => {
  res.status(200).json({ message: 'Logged out' });
});

module.exports = { signup, login, logout };
