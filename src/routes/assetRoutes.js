const express = require('express');
const router = express.Router();
const {
  registerAsset,
  getAsset,
  getAllAssets,
} = require('../controllers/assetController');

// All routes are now public (no authentication required)
router.post('/register', registerAsset);
router.get('/:assetId', getAsset);
router.get('/', getAllAssets);

module.exports = router;

