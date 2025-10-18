const mongoose = require('mongoose');

const transferSchema = new mongoose.Schema({
  transferId: {
    type: String,
    required: true,
    unique: true,
  },
  assetId: {
    type: String,
    required: true,
  },
  from: {
    type: String, // userId
    required: true,
  },
  to: {
    type: String, // userId
    required: true,
  },
  fractions: {
    type: Number,
    required: true,
    min: 1,
  },
  riskScoreHash: {
    type: String,
    default: null,
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Executed', 'Rejected'],
    default: 'Pending',
  },
  approvals: {
    bank: {
      type: Boolean,
      default: false,
    },
    notary: {
      type: Boolean,
      default: false,
    },
  },
  txHash: {
    type: String,
    default: null,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  executedAt: {
    type: Date,
    default: null,
  },
});

module.exports = mongoose.model('Transfer', transferSchema);

