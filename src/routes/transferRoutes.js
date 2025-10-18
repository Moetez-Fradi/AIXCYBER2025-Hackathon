const express = require('express');
const router = express.Router();
const {
  requestTransfer,
  approveTransfer,
  getTransferStatus,
  getUserTransfers,
} = require('../controllers/transferController');

// All routes are now public (no authentication required)
router.post('/request', requestTransfer);
router.post('/:id/approve', approveTransfer);
router.get('/:id', getTransferStatus);
router.get('/', getUserTransfers);

module.exports = router;

