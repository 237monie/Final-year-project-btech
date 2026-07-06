const jwt = require('jsonwebtoken');
const { error } = require('../utils/response');

const requireAuth = (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) return error(res, 'Unauthorized: no token', 401);

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return error(res, 'Unauthorized: invalid token', 401);
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return error(res, 'Unauthorized', 401);
  if (!roles.includes(req.user.role)) return error(res, 'Forbidden: insufficient permissions', 403);
  next();
};

module.exports = { requireAuth, requireRole };
