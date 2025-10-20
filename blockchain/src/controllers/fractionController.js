const Asset = require('../models/Asset');
const { createFractionToken } = require('../services/hederaHTS');
const { submitMessage } = require('../services/hederaHCS');
const logger = require('../utils/logger');
const { ValidationError, BlockchainError } = require('../middleware/errorHandler');

/**
 * Issue fractions for a registered asset
 */
const issueFractions = async (req, res, next) => {
  try {
    const { assetId, owner } = req.body;

    if (!owner) {
      throw new ValidationError('Owner userId is required');
    }

    // Validate asset exists
    const asset = await Asset.findOne({ assetId });

    if (!asset) {
      throw new ValidationError('Asset not found');
    }

    // Check ownership
    if (asset.owner !== owner) {
      throw new ValidationError('Only the asset owner can issue fractions');
    }

    // Check if already issued
    if (asset.htsTokenId) {
      throw new ValidationError('Fractions already issued for this asset');
    }

    // Create HTS token
    let tokenId;
    try {
      tokenId = await createFractionToken(
        asset.assetId,
        asset.type,
        asset.totalFractions
      );
    } catch (error) {
      throw new BlockchainError(`Failed to create token: ${error.message}`);
    }

    // Update asset
    asset.htsTokenId = tokenId;
    asset.issuedFractions = asset.totalFractions;
    asset.status = 'Issued';
    await asset.save();

    // Log issuance on HCS
    try {
      await submitMessage(asset.hcsTopicId, {
        type: 'FRACTIONS_ISSUED',
        assetId: asset.assetId,
        tokenId,
        totalFractions: asset.totalFractions,
        owner,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.warn('Failed to log issuance on HCS', error);
    }

    logger.info('Fractions issued', { assetId, tokenId, totalFractions: asset.totalFractions });

    res.status(201).json({
      success: true,
      message: 'Fractions issued successfully',
      data: {
        assetId: asset.assetId,
        htsTokenId: tokenId,
        totalFractions: asset.totalFractions,
        owner: asset.owner,
        status: asset.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's fraction balance
 */
const getBalance = async (req, res, next) => {
  try {
    const { assetId, userId } = req.query;

    if (!assetId) {
      throw new ValidationError('Asset ID is required');
    }

    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    const asset = await Asset.findOne({ assetId });

    if (!asset) {
      throw new ValidationError('Asset not found');
    }

    if (!asset.htsTokenId) {
      throw new ValidationError('Fractions not yet issued for this asset');
    }

    // For MVP, we'll return owner's balance as total fractions
    // In production, query Hedera for actual balance
    const balance = asset.owner === userId ? asset.totalFractions : 0;

    res.json({
      success: true,
      data: {
        assetId: asset.assetId,
        userId: userId,
        balance,
        tokenId: asset.htsTokenId,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  issueFractions,
  getBalance,
};

