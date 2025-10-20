const logger = require('../utils/logger');

/**
 * Check if user has one of the required roles
 * @param  {...string} roles - Allowed roles
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
    }

    if (!roles.includes(req.user.role)) {
      logger.warn('Access denied - insufficient permissions', {
        userId: req.user.userId,
        userRole: req.user.role,
        requiredRoles: roles,
      });

      return res.status(403).json({
        success: false,
        error: `Access denied. Required role: ${roles.join(' or ')}`,
      });
    }

    next();
  };
};

/**
 * Ensure user has completed KYC
 */
const requireKYC = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
    });
  }

  if (!req.user.kycVerified) {
    logger.warn('Access denied - KYC not verified', {
      userId: req.user.userId,
    });

    return res.status(403).json({
      success: false,
      error: 'KYC verification required for this operation',
    });
  }

  next();
};

module.exports = {
  requireRole,
  requireKYC,
};

