const express = require('express');
const router = express.Router();
const {
  createUser,
  verifyKYC,
  getUserProfile,
  getAllUsers,
} = require('../controllers/userController');

// All routes are now public (no authentication required)
router.post('/register', createUser);
router.post('/kyc-verify', verifyKYC);
router.get('/profile', getUserProfile);
router.get('/all', getAllUsers);

module.exports = router;

