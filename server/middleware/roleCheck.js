import { ApiError } from '../utils/ApiError.js';

/**
 * Role-based access control - allow only specified roles
 * @param  {...string} roles - Allowed roles: admin, staff, support, management
 */
export const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Not authenticated.'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'Access denied. Insufficient permissions.'));
    }
    next();
  };
};
