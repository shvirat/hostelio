import { verifyToken } from '../utils/auth.js';
import User from '../models/User.js';
import { ApiResponse } from '../utils/ApiResponse.js';

/**
 * Middleware to protect routes and verify JWT bearer token
 */
export const protect = async (req, res, next) => {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json(ApiResponse.error('Access denied. No authentication token provided.', null));
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.userId) {
      return res.status(401).json(ApiResponse.error('Invalid or expired authentication session. Please sign in again.', null));
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json(ApiResponse.error('User account associated with this session no longer exists.', null));
    }

    if (user.status === 'Suspended' || user.status === 'Inactive') {
      return res.status(403).json(ApiResponse.error('Your account is currently inactive or suspended. Please contact administrator.', null));
    }

    // Temporary password enforcement: block all protected APIs except password-change
    if (user.mustChangePassword) {
      const isChangePasswordPath =
        req.originalUrl?.includes('/auth/change-password') || req.path === '/change-password';
      if (!isChangePasswordPath) {
        return res.status(403).json({
          success: false,
          message: 'Password change required before accessing application resources.',
          code: 'PASSWORD_CHANGE_REQUIRED',
          data: { mustChangePassword: true },
        });
      }
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Optional authentication middleware: parses token if present, but doesn't block if missing
 */
export const optionalAuth = async (req, _res, next) => {
  try {
    let token = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = verifyToken(token);
      if (decoded && decoded.userId) {
        const user = await User.findById(decoded.userId);
        if (user && (user.status === 'Active' || user.status === 'approved')) {
          req.user = user;
        }
      }
    }
    next();
  } catch {
    next();
  }
};

/**
 * Middleware to restrict route to specific roles
 * @param  {...string} roles Allowed roles ('admin', 'warden', 'student')
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json(ApiResponse.error('Unauthenticated request', null));
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json(
        ApiResponse.error(
          `Forbidden: Role '${req.user.role}' is not authorized to access this resource.`,
          null
        )
      );
    }

    next();
  };
};
