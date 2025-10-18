const express = require('express');
const router = express.Router();
const {
  issueFractions,
  getBalance,
} = require('../controllers/fractionController');

// All routes are now public (no authentication required)
router.post('/issue', issueFractions);
router.get('/balance', getBalance);

module.exports = router;

