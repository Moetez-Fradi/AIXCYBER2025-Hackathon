const RiskScore = require('../models/RiskScore');
const Asset = require('../models/Asset');
const { generateDocHash } = require('../utils/hash');
const { validateRiskScoreData } = require('../utils/validators');
const { submitMessage } = require('../services/hederaHCS');
const logger = require('../utils/logger');
const { ValidationError } = require('../middleware/errorHandler');

/**
 * Record AI risk score and valuation
 */
const recordRiskScore = async (req, res, next) => {
  try {
    const { assetId, valuation, riskScore, aiModelVersion } = req.body;

    // Validate risk score data
    const validation = validateRiskScoreData({ assetId, valuation, riskScore });
    if (!validation.isValid) {
      throw new ValidationError(validation.errors.join(', '));
    }

    // Validate asset exists
    const asset = await Asset.findOne({ assetId });
    if (!asset) {
      throw new ValidationError('Asset not found');
    }

    // Generate hash of risk score data
    const hash = generateDocHash({
      assetId,
      valuation,
      riskScore,
      aiModelVersion: aiModelVersion || 'v1.0',
      timestamp: new Date().toISOString(),
    });

    // Store risk score
    const riskScoreRecord = new RiskScore({
      assetId,
      valuation,
      riskScore,
      aiModelVersion: aiModelVersion || 'v1.0',
      hash,
    });

    await riskScoreRecord.save();

    // Log on HCS
    try {
      await submitMessage(asset.hcsTopicId, {
        type: 'RISK_SCORE_RECORDED',
        assetId,
        valuation,
        riskScore,
        hash,
        aiModelVersion: aiModelVersion || 'v1.0',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.warn('Failed to log risk score on HCS', error);
    }

    logger.info('Risk score recorded', { assetId, valuation, riskScore });

    res.status(201).json({
      success: true,
      message: 'Risk score recorded successfully',
      data: {
        assetId: riskScoreRecord.assetId,
        valuation: riskScoreRecord.valuation,
        riskScore: riskScoreRecord.riskScore,
        aiModelVersion: riskScoreRecord.aiModelVersion,
        hash: riskScoreRecord.hash,
        timestamp: riskScoreRecord.timestamp,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get latest risk score for an asset
 */
const getRiskScore = async (req, res, next) => {
  try {
    const { assetId } = req.params;

    const asset = await Asset.findOne({ assetId });
    if (!asset) {
      throw new ValidationError('Asset not found');
    }

    // Get latest risk score
    const riskScore = await RiskScore.findOne({ assetId })
      .sort({ timestamp: -1 })
      .limit(1);

    if (!riskScore) {
      return res.json({
        success: true,
        message: 'No risk score available for this asset',
        data: null,
      });
    }

    res.json({
      success: true,
      data: riskScore,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get risk score history for an asset
 */
const getRiskScoreHistory = async (req, res, next) => {
  try {
    const { assetId } = req.params;

    const asset = await Asset.findOne({ assetId });
    if (!asset) {
      throw new ValidationError('Asset not found');
    }

    const history = await RiskScore.find({ assetId })
      .sort({ timestamp: -1 });

    res.json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  recordRiskScore,
  getRiskScore,
  getRiskScoreHistory,
};

