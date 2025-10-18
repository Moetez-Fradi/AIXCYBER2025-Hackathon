const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * Authenticate user via API key
 */
const authenticateAPIKey = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
      return res.status(401).json({
        success: false,
        error: 'API key is required. Please provide x-api-key header.',
      });
    }

    const user = await User.findOne({ apiKey });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid API key',
      });
    }

    // Attach user to request
    req.user = user;
    logger.debug('User authenticated', { userId: user.userId, role: user.role });

    next();
  } catch (error) {
    logger.error('Authentication error', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed',
    });
  }
};

module.exports = {
  authenticateAPIKey,
};

