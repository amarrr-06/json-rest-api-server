const jwt = require('jsonwebtoken');
const { AppError } = require('./errorHandler');

/**
 * Middleware that verifies a Bearer JWT from the Authorization header
 * and attaches the authenticated user's ID to req.user.
 */
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required. Please provide a Bearer token.', 401));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(new AppError('Authentication token is missing.', 401));
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return next(new Error('JWT_SECRET is not configured'));
  }

  try {
    const decoded = jwt.verify(token, secret);
    if (!decoded || !decoded.userId) {
      return next(new AppError('Invalid authentication token.', 401));
    }

    req.user = { id: decoded.userId };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Authentication token has expired.', 401));
    }
    return next(new AppError('Invalid authentication token.', 401));
  }
};

module.exports = authMiddleware;

