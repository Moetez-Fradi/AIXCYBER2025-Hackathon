const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Asset = require('../models/Asset');
const hedera = require('../services/hederaClient');
const kyc = require('../middleware/kyc');

// Create transfer request
router.post('/request', kyc(['investor','owner']), async (req, res) => {
  try {
    const { asset_id, from, to, fractions } = req.body;
    if (!asset_id || !from || !to || !fractions) return res.status(400).json({ error: 'missing fields' });
    const event = await Event.create({ asset_id, type: 'transfer_request', payload: { from, to, fractions, approvals: { bank: false, notary: false } } });
    res.json({ success: true, request: event });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Approve transfer (bank or notary)
router.post('/:id/approve', kyc(['bank','notary']), async (req, res) => {
  try {
    const id = req.params.id;
    const role = req.user.role;
    const event = await Event.findById(id);
    if (!event || event.type !== 'transfer_request') return res.status(404).json({ error: 'request not found' });
    const approvals = event.payload.approvals || {};
    approvals[role] = true;
    event.payload.approvals = approvals;
    await event.save();
    // If both approvals true, execute transfer
    if (approvals.bank && approvals.notary) {
      // Perform HTS transfer (simulated)
      const tokenId = (await Asset.findOne({ asset_id: event.asset_id })).fraction.tokenId;
      await hedera.transferTokens(tokenId, event.payload.from, event.payload.to, event.payload.fractions);
      await hedera.hcsPublish(event.asset_id, { action: 'transfer', from: event.payload.from, to: event.payload.to, fractions: event.payload.fractions });
      await Event.create({ asset_id: event.asset_id, type: 'transfer_executed', payload: { from: event.payload.from, to: event.payload.to, fractions: event.payload.fractions } });
    }
    res.json({ success: true, event });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
