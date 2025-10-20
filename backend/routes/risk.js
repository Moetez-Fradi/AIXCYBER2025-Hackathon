const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const hedera = require('../services/hederaClient');
const kyc = require('../middleware/kyc');
const crypto = require('crypto');

router.post('/:assetId', kyc(['owner','bank','notary','investor']), async (req, res) => {
  try {
    const { assetId } = req.params;
    const { valuation, risk_score, ai_model_version } = req.body;
    if (valuation == null || risk_score == null) return res.status(400).json({ error: 'missing fields' });
    const payload = { asset_id: assetId, valuation, risk_score, ai_model_version, timestamp: new Date() };
    const hash = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
    await hedera.hcsPublish(assetId, { action: 'risk_snapshot', hash });
    const event = await Event.create({ asset_id: assetId, type: 'risk_snapshot', payload: { ...payload, hash } });
    res.json({ success: true, event });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
