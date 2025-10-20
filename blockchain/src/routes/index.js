const express = require('express');
const router = express.Router();

const userRoutes = require('./userRoutes');
const assetRoutes = require('./assetRoutes');
const fractionRoutes = require('./fractionRoutes');
const transferRoutes = require('./transferRoutes');
const riskRoutes = require('./riskRoutes');
const auditRoutes = require('./auditRoutes');

// Mount routes
router.use('/users', userRoutes);
router.use('/assets', assetRoutes);
router.use('/fractions', fractionRoutes);
router.use('/transfers', transferRoutes);
router.use('/risk', riskRoutes);
router.use('/audit', auditRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Real Estate Tokenization API is running',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;

