import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

const assistantRoles = new Set(['donor', 'requester', 'admin']);

const optionalAssistantAuth = asyncHandler(async (req, res, next) => {
  req.user = undefined;
  req.assistantUserRole = null;
  const authorization = req.headers.authorization || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match || !process.env.JWT_SECRET) return next();

  let payload;
  try {
    payload = jwt.verify(match[1], process.env.JWT_SECRET);
  } catch (error) {
    req.assistantAuthError = error.name === 'TokenExpiredError' ? 'expired' : 'invalid';
    return next();
  }

  if (
    !payload
    || typeof payload === 'string'
    || !mongoose.isValidObjectId(payload.id)
    || !assistantRoles.has(payload.role)
  ) {
    return next();
  }

  const user = await User.findById(payload.id);
  if (user && !user.isBlocked) {
    req.user = user;
    req.assistantUserRole = user.role;
  }
  return next();
});

export default optionalAssistantAuth;
