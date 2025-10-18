const mongoose = require('mongoose');

const approvalSchema = new mongoose.Schema({
  transferId: {
    type: String,
    required: true,
  },
  approver: {
    type: String, // userId
    required: true,
  },
  role: {
    type: String,
    enum: ['Bank', 'Notary'],
    required: true,
  },
  approved: {
    type: Boolean,
    required: true,
  },
  comments: {
    type: String,
    default: '',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Approval', approvalSchema);

