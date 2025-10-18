const User = require('../models/User');
const Asset = require('../models/Asset');
const { generateUniqueId } = require('../utils/hash');
const logger = require('../utils/logger');
const { ValidationError } = require('../middleware/errorHandler');

/**
 * Create a new user
 */
const createUser = async (req, res, next) => {
  try {
    const { name, email, role, hederaAccountId } = req.body;

    // Validate required fields
    if (!name || !email || !role) {
      throw new ValidationError('Name, email, and role are required');
    }

    // Validate role
    const validRoles = ['Owner', 'Bank', 'Notary', 'Investor', 'Regulator'];
    if (!validRoles.includes(role)) {
      throw new ValidationError(`Invalid role. Must be one of: ${validRoles.join(', ')}`);
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ValidationError('Email already registered');
    }

    const userId = generateUniqueId('USER');

    const user = new User({
      userId,
      name,
      email,
      role,
      hederaAccountId: hederaAccountId || process.env.HEDERA_OPERATOR_ID,
    });

    await user.save();

    logger.info('User created', { userId, role, email });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
        apiKey: user.apiKey,
        kycVerified: user.kycVerified,
        hederaAccountId: user.hederaAccountId,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify user KYC (mock implementation)
 */
const verifyKYC = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    const user = await User.findOne({ userId });

    if (!user) {
      throw new ValidationError('User not found');
    }

    user.kycVerified = true;
    await user.save();

    logger.info('KYC verified', { userId });

    res.json({
      success: true,
      message: 'KYC verified successfully',
      data: {
        userId: user.userId,
        kycVerified: user.kycVerified,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user profile and holdings
 */
const getUserProfile = async (req, res, next) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      throw new ValidationError('userId is required as query parameter');
    }

    const user = await User.findOne({ userId });

    if (!user) {
      throw new ValidationError('User not found');
    }

    // Get assets owned by user
    const ownedAssets = await Asset.find({ owner: user.userId });

    res.json({
      success: true,
      data: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
        kycVerified: user.kycVerified,
        hederaAccountId: user.hederaAccountId,
        ownedAssets: ownedAssets.length,
        assets: ownedAssets.map(asset => ({
          assetId: asset.assetId,
          type: asset.type,
          totalFractions: asset.totalFractions,
          htsTokenId: asset.htsTokenId,
          status: asset.status,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all users (admin/debugging)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-apiKey');

    res.json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createUser,
  verifyKYC,
  getUserProfile,
  getAllUsers,
};

