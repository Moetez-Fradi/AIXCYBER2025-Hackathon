const Asset = require('../models/Asset');
const { generateDocHash, generateUniqueId } = require('../utils/hash');
const { validateAssetData } = require('../utils/validators');
const { createTopic, submitMessage } = require('../services/hederaHCS');
const logger = require('../utils/logger');
const { ValidationError, BlockchainError } = require('../middleware/errorHandler');

/**
 * Register a new property asset
 */
const registerAsset = async (req, res, next) => {
  try {
    const { type, description, location, totalFractions, documentContent, owner } = req.body;

    if (!owner) {
      throw new ValidationError('Owner userId is required');
    }

    // Validate asset data
    const validation = validateAssetData({ type, description, totalFractions });
    if (!validation.isValid) {
      throw new ValidationError(validation.errors.join(', '));
    }

    // Generate asset ID and document hash
    const assetId = generateUniqueId('ASSET');
    const docHash = generateDocHash(documentContent || `${type}-${description}-${Date.now()}`);

    // Create HCS topic for asset events
    let hcsTopicId;
    try {
      hcsTopicId = await createTopic(`Asset Events: ${assetId}`);
    } catch (error) {
      throw new BlockchainError(`Failed to create HCS topic: ${error.message}`);
    }

    // Create asset in database
    const asset = new Asset({
      assetId,
      docHash,
      type,
      description,
      location: location || '',
      owner,
      totalFractions,
      hcsTopicId,
      status: 'Registered',
    });

    await asset.save();

    // Log registration event on HCS
    try {
      await submitMessage(hcsTopicId, {
        type: 'ASSET_REGISTERED',
        assetId,
        docHash,
        owner,
        totalFractions,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.warn('Failed to log registration on HCS', error);
    }

    logger.info('Asset registered', { assetId, owner, type });

    res.status(201).json({
      success: true,
      message: 'Asset registered successfully',
      data: {
        assetId: asset.assetId,
        docHash: asset.docHash,
        type: asset.type,
        description: asset.description,
        location: asset.location,
        owner: asset.owner,
        totalFractions: asset.totalFractions,
        hcsTopicId: asset.hcsTopicId,
        status: asset.status,
        timestamp: asset.timestamp,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get asset details
 */
const getAsset = async (req, res, next) => {
  try {
    const { assetId } = req.params;

    const asset = await Asset.findOne({ assetId });

    if (!asset) {
      throw new ValidationError('Asset not found');
    }

    res.json({
      success: true,
      data: asset,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all assets
 */
const getAllAssets = async (req, res, next) => {
  try {
    const { status, type, owner } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (type) filter.type = type;
    if (owner) filter.owner = owner;

    const assets = await Asset.find(filter).sort({ timestamp: -1 });

    res.json({
      success: true,
      count: assets.length,
      data: assets,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerAsset,
  getAsset,
  getAllAssets,
};

