const mongoose = require('mongoose');

const riskScoreSchema = new mongoose.Schema({
  assetId: {
    type: String,
    required: true,
  },
  valuation: {
    type: Number,
    required: true,
    min: 0,
  },
  riskScore: {
    type: Number,
    required: true,
    min: 0,
    max: 1,
  },
  aiModelVersion: {
    type: String,
    default: 'v1.0',
  },
  hash: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Index for quick lookup of latest risk score
riskScoreSchema.index({ assetId: 1, timestamp: -1 });

module.exports = mongoose.model('RiskScore', riskScoreSchema);

