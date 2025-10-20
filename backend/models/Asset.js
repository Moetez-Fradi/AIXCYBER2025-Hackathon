const mongoose = require('mongoose');

const FractionInfo = new mongoose.Schema({
  tokenId: String,
  totalSupply: Number,
  issued: Number
}, { _id: false });

const AssetSchema = new mongoose.Schema({
  asset_id: { type: String, unique: true },
  hash_doc: String,
  type: String,
  owner: String,
  total_fractions: Number,
  issued_fractions: Number,
  timestamp: { type: Date, default: Date.now },
  fraction: FractionInfo
});

module.exports = mongoose.model('Asset', AssetSchema);
