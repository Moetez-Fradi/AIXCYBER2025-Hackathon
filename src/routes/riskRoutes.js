const express = require('express');
const router = express.Router();
const {
  recordRiskScore,
  getRiskScore,
  getRiskScoreHistory,
} = require('../controllers/riskController');

// All routes are now public (no authentication required)
router.post('/record', recordRiskScore);
router.get('/:assetId', getRiskScore);
router.get('/:assetId/history', getRiskScoreHistory);

module.exports = router;

