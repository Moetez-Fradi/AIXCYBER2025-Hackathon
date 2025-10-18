const express = require('express');
const router = express.Router();
const {
  getAssetHistory,
  getAllTransfers,
  getSystemStats,
} = require('../controllers/auditController');

// All routes are now public (no authentication required)
router.get('/asset/:assetId', getAssetHistory);
router.get('/transfers', getAllTransfers);
router.get('/stats', getSystemStats);

module.exports = router;

