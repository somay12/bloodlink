import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

const protect = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    const error = new Error('Authentication required');
    error.statusCode = 401;
    throw error;
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined');
  }

  let payload;
  try {
    payload = jwt.verify(match[1], process.env.JWT_SECRET);
  } catch {
    const error = new Error('Invalid or expired token');
    error.statusCode = 401;
    throw error;
  }

  if (!payload || typeof payload === 'string' || !payload.id) {
    const error = new Error('Invalid or expired token');
    error.statusCode = 401;
    throw error;
  }

  const user = await User.findById(payload.id);
  if (!user || user.isBlocked) {
    const error = new Error('User is not authorized');
    error.statusCode = 401;
    throw error;
  }

  req.user = user;
  return next();
});

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      data: null,
      message: 'Authentication required',
    });
  }

  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      data: null,
      message: 'You do not have permission to access this resource',
    });
  }

  return next();
};

export { protect, authorize };
