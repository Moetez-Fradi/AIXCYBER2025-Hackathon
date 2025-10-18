const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  assetId: {
    type: String,
    required: true,
    unique: true,
  },
  docHash: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['House', 'Land', 'Shop', 'Apartment', 'Commercial'],
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  location: {
    type: String,
    default: '',
  },
  owner: {
    type: String, // userId
    required: true,
  },
  totalFractions: {
    type: Number,
    required: true,
    min: 1,
  },
  issuedFractions: {
    type: Number,
    default: 0,
  },
  htsTokenId: {
    type: String,
    default: null,
  },
  hcsTopicId: {
    type: String,
    default: null,
  },
  status: {
    type: String,
    enum: ['Registered', 'Issued', 'Active', 'Inactive'],
    default: 'Registered',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Asset', assetSchema);

