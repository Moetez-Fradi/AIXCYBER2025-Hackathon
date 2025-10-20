const express = require('express');
const router = express.Router();
const Asset = require('../models/Asset');
const Event = require('../models/Event');
const hedera = require('../services/hederaClient');
const kyc = require('../middleware/kyc');

// Register asset
router.post('/register', kyc(['owner','notary']), async (req, res) => {
  try {
    const { asset_id, hash_doc, type, owner, total_fractions } = req.body;
    if (!asset_id || !hash_doc || !owner) return res.status(400).json({ error: 'missing fields' });
    const asset = new Asset({ asset_id, hash_doc, type, owner, total_fractions: total_fractions || 1000, issued_fractions: 0 });
    await asset.save();
    await hedera.hcsPublish(asset.asset_id, { action: 'register', asset_id, hash_doc, owner });
    await Event.create({ asset_id, type: 'register', payload: { asset_id, hash_doc, owner } });
    res.json({ success: true, asset });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Issue fractions (create token + mint to owner)
router.post('/:id/issue', kyc(['owner','bank']), async (req, res) => {
  try {
    const assetId = req.params.id;
    const asset = await Asset.findOne({ asset_id: assetId });
    if (!asset) return res.status(404).json({ error: 'asset not found' });
    if (asset.fraction && asset.fraction.tokenId) return res.status(400).json({ error: 'fractions already issued' });
    const tokenId = await hedera.createToken(asset);
    asset.fraction = { tokenId, totalSupply: asset.total_fractions, issued: asset.issued_fractions };
    asset.issued_fractions = asset.total_fractions;
    await asset.save();
    await hedera.mintTokens(tokenId, asset.total_fractions, asset.owner);
    await hedera.hcsPublish(asset.asset_id, { action: 'issue', asset_id: asset.asset_id, tokenId });
    await Event.create({ asset_id: asset.asset_id, type: 'issue', payload: { tokenId } });
    res.json({ success: true, asset });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Get asset history
router.get('/:id/history', kyc(['owner','investor','bank','notary','regulator']), async (req, res) => {
  try {
    const assetId = req.params.id;
    const events = await Event.find({ asset_id: assetId }).sort({ timestamp: 1 });
    res.json({ success: true, events });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
