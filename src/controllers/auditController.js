const Asset = require('../models/Asset');
const Transfer = require('../models/Transfer');
const { getTopicMessages } = require('../services/hederaHCS');
const logger = require('../utils/logger');
const { ValidationError } = require('../middleware/errorHandler');

/**
 * Get complete audit trail for an asset from HCS
 */
const getAssetHistory = async (req, res, next) => {
  try {
    const { assetId } = req.params;

    // Validate asset exists
    const asset = await Asset.findOne({ assetId });
    if (!asset) {
      throw new ValidationError('Asset not found');
    }

    if (!asset.hcsTopicId) {
      return res.json({
        success: true,
        message: 'No blockchain history available for this asset',
        data: {
          assetId,
          events: [],
        },
      });
    }

    // Get messages from HCS topic
    let messages = [];
    try {
      messages = await getTopicMessages(asset.hcsTopicId);
    } catch (error) {
      logger.warn('Failed to retrieve HCS messages', error);
    }

    logger.info('Asset history retrieved', { assetId, eventCount: messages.length });

    res.json({
      success: true,
      data: {
        assetId: asset.assetId,
        hcsTopicId: asset.hcsTopicId,
        eventCount: messages.length,
        events: messages,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all transfers (regulator view)
 */
const getAllTransfers = async (req, res, next) => {
  try {
    const { status, assetId, from, to } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (assetId) filter.assetId = assetId;
    if (from) filter.from = from;
    if (to) filter.to = to;

    const transfers = await Transfer.find(filter)
      .sort({ timestamp: -1 });

    res.json({
      success: true,
      count: transfers.length,
      data: transfers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get system statistics (regulator dashboard)
 */
const getSystemStats = async (req, res, next) => {
  try {
    const totalAssets = await Asset.countDocuments();
    const activeAssets = await Asset.countDocuments({ status: 'Active' });
    const totalTransfers = await Transfer.countDocuments();
    const pendingTransfers = await Transfer.countDocuments({ status: 'Pending' });
    const executedTransfers = await Transfer.countDocuments({ status: 'Executed' });

    res.json({
      success: true,
      data: {
        assets: {
          total: totalAssets,
          active: activeAssets,
        },
        transfers: {
          total: totalTransfers,
          pending: pendingTransfers,
          executed: executedTransfers,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAssetHistory,
  getAllTransfers,
  getSystemStats,
};

