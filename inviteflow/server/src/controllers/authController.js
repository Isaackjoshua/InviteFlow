const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');
const { success, error } = require('../utils/apiResponse');
const { jwtSecret, jwtExpiresIn } = require('../config');

function signToken(userId) {
  return jwt.sign({ userId }, jwtSecret, { expiresIn: jwtExpiresIn });
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return error(res, 'Email and password are required', 400);

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { organization: true },
  });

  if (!user) return error(res, 'Invalid credentials', 401);

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return error(res, 'Invalid credentials', 401);

  const token = signToken(user.id);
  const { password: _, ...safeUser } = user;
  return success(res, { user: safeUser, token }, 'Login successful');
}

async function logout(req, res) {
  return success(res, null, 'Logged out successfully');
}

async function me(req, res) {
  const { password: _, ...safeUser } = req.user;
  return success(res, safeUser, 'User profile');
}

module.exports = { login, logout, me };
