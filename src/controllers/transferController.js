const Transfer = require('../models/Transfer');
const Approval = require('../models/Approval');
const Asset = require('../models/Asset');
const User = require('../models/User');
const { generateUniqueId } = require('../utils/hash');
const { validateTransferRequest } = require('../utils/validators');
const { transferFractions } = require('../services/hederaHTS');
const { submitMessage } = require('../services/hederaHCS');
const logger = require('../utils/logger');
const { ValidationError, BlockchainError } = require('../middleware/errorHandler');

/**
 * Request a transfer of fractions
 */
const requestTransfer = async (req, res, next) => {
  try {
    const { assetId, to, fractions, riskScoreHash, from } = req.body;

    if (!from) {
      throw new ValidationError('from (sender userId) is required');
    }

    // Validate transfer data
    const validation = validateTransferRequest({ assetId, to, fractions });
    if (!validation.isValid) {
      throw new ValidationError(validation.errors.join(', '));
    }

    // Validate asset exists
    const asset = await Asset.findOne({ assetId });
    if (!asset) {
      throw new ValidationError('Asset not found');
    }

    if (!asset.htsTokenId) {
      throw new ValidationError('Fractions not yet issued for this asset');
    }

    // Validate recipient exists
    const recipient = await User.findOne({ userId: to });
    if (!recipient) {
      throw new ValidationError('Recipient user not found');
    }

    // Check recipient KYC
    if (!recipient.kycVerified) {
      throw new ValidationError('Recipient must be KYC verified');
    }

    // Create transfer request
    const transferId = generateUniqueId('TRANSFER');

    const transfer = new Transfer({
      transferId,
      assetId,
      from,
      to,
      fractions,
      riskScoreHash: riskScoreHash || null,
      status: 'Pending',
    });

    await transfer.save();

    logger.info('Transfer requested', { transferId, assetId, from, to, fractions });

    res.status(201).json({
      success: true,
      message: 'Transfer request created. Awaiting Bank and Notary approval.',
      data: {
        transferId: transfer.transferId,
        assetId: transfer.assetId,
        from: transfer.from,
        to: transfer.to,
        fractions: transfer.fractions,
        status: transfer.status,
        approvals: transfer.approvals,
        timestamp: transfer.timestamp,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Approve a transfer (Bank or Notary)
 */
const approveTransfer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { approved, comments, approverUserId, role } = req.body;

    if (!approverUserId) {
      throw new ValidationError('approverUserId is required');
    }

    if (!role) {
      throw new ValidationError('role is required');
    }

    // Validate role
    if (!['Bank', 'Notary'].includes(role)) {
      throw new ValidationError('Only Bank or Notary can approve transfers');
    }

    const approver = await User.findOne({ userId: approverUserId });
    if (!approver) {
      throw new ValidationError('Approver user not found');
    }

    // Find transfer
    const transfer = await Transfer.findOne({ transferId: id });
    if (!transfer) {
      throw new ValidationError('Transfer not found');
    }

    if (transfer.status !== 'Pending') {
      throw new ValidationError(`Transfer is already ${transfer.status.toLowerCase()}`);
    }

    // Record approval
    const approval = new Approval({
      transferId: id,
      approver: approverUserId,
      role: role,
      approved: approved !== false, // Default to true
      comments: comments || '',
    });

    await approval.save();

    // Update transfer approvals
    if (role === 'Bank') {
      transfer.approvals.bank = approved !== false;
    } else if (role === 'Notary') {
      transfer.approvals.notary = approved !== false;
    }

    await transfer.save();

    logger.info('Transfer approval recorded', {
      transferId: id,
      approver: approverUserId,
      role: role,
      approved: approved !== false,
    });

    // Check if both approvals are complete
    if (transfer.approvals.bank && transfer.approvals.notary) {
      // Execute transfer automatically
      try {
        await executeTransferInternal(transfer);
        
        res.json({
          success: true,
          message: 'Transfer approved and executed successfully',
          data: {
            transferId: transfer.transferId,
            status: transfer.status,
            approvals: transfer.approvals,
            txHash: transfer.txHash,
          },
        });
        return;
      } catch (error) {
        logger.error('Failed to execute transfer after approval', error);
        throw new BlockchainError('Transfer approved but execution failed');
      }
    }

    res.json({
      success: true,
      message: `Transfer ${role.toLowerCase()} approval recorded`,
      data: {
        transferId: transfer.transferId,
        status: transfer.status,
        approvals: transfer.approvals,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Internal function to execute transfer on blockchain
 */
const executeTransferInternal = async (transfer) => {
  const asset = await Asset.findOne({ assetId: transfer.assetId });
  
  if (!asset || !asset.htsTokenId) {
    throw new Error('Asset or token not found');
  }

  // Get Hedera account IDs
  const fromUser = await User.findOne({ userId: transfer.from });
  const toUser = await User.findOne({ userId: transfer.to });

  // Execute token transfer on Hedera
  const txHash = await transferFractions(
    asset.htsTokenId,
    fromUser.hederaAccountId,
    toUser.hederaAccountId,
    transfer.fractions
  );

  // Update transfer record
  transfer.status = 'Executed';
  transfer.txHash = txHash;
  transfer.executedAt = new Date();
  await transfer.save();

  // Log transfer on HCS
  try {
    await submitMessage(asset.hcsTopicId, {
      type: 'TRANSFER_EXECUTED',
      transferId: transfer.transferId,
      assetId: transfer.assetId,
      from: transfer.from,
      to: transfer.to,
      fractions: transfer.fractions,
      txHash,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.warn('Failed to log transfer on HCS', error);
  }

  logger.info('Transfer executed', { 
    transferId: transfer.transferId, 
    txHash 
  });
};

/**
 * Get transfer status
 */
const getTransferStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    const transfer = await Transfer.findOne({ transferId: id });

    if (!transfer) {
      throw new ValidationError('Transfer not found');
    }

    // Get approvals
    const approvals = await Approval.find({ transferId: id });

    res.json({
      success: true,
      data: {
        ...transfer.toObject(),
        approvalDetails: approvals,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all transfers for user
 */
const getUserTransfers = async (req, res, next) => {
  try {
    const { userId, status } = req.query;

    const filter = {};

    if (userId) {
      filter.$or = [{ from: userId }, { to: userId }];
    }

    if (status) {
      filter.status = status;
    }

    const transfers = await Transfer.find(filter).sort({ timestamp: -1 });

    res.json({
      success: true,
      count: transfers.length,
      data: transfers,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  requestTransfer,
  approveTransfer,
  getTransferStatus,
  getUserTransfers,
};

