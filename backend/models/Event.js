const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  asset_id: String,
  type: String,
  payload: mongoose.Schema.Types.Mixed,
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Event', EventSchema);
