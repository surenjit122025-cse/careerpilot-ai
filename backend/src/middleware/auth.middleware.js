import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { sendError } from '../utils/response.js';

function verifyAndAttachUser(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 'Authentication required. Missing Bearer token.', 'UNAUTHORIZED', 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: (decoded.role || 'STUDENT').toUpperCase(),
    };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return sendError(res, 'Access token has expired. Please refresh your token.', 'TOKEN_EXPIRED', 401);
    }
    return sendError(res, 'Invalid or malformed authentication token.', 'UNAUTHORIZED', 401);
  }
}

/**
 * Authentication middleware.
 * Supports both authenticate and authenticate() forms.
 */
export const authenticate = (arg1, arg2, arg3) => {
  // If invoked directly as middleware: authenticate(req, res, next)
  if (arg2 && typeof arg3 === 'function') {
    return verifyAndAttachUser(arg1, arg2, arg3);
  }
  // If invoked as a function: authenticate()
  return (req, res, next) => verifyAndAttachUser(req, res, next);
};

/**
 * Role-Based Access Control (RBAC) middleware.
 * Example: authorize("STUDENT"), authorize("RECRUITER", "ADMIN")
 */
export const authorize = (...allowedRoles) => {
  const normalizedAllowed = allowedRoles.map((r) => r.toUpperCase());

  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return sendError(res, 'Authentication required before authorization check.', 'UNAUTHORIZED', 401);
    }

    const userRole = req.user.role.toUpperCase();

    if (!normalizedAllowed.includes(userRole)) {
      return sendError(
        res,
        `Access denied. Required role: ${normalizedAllowed.join(' or ')}. Current role: ${userRole}.`,
        'FORBIDDEN',
        403
      );
    }

    next();
  };
};

/**
 * Optional authentication middleware.
 * Attaches user if valid Bearer token provided, but proceeds unauthenticated if missing.
 */
export const optionalAuthenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: (decoded.role || 'STUDENT').toUpperCase(),
    };
  } catch (err) {
    req.user = null;
  }
  next();
};
