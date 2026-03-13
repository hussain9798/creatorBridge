const express = require('express');
const router = express.Router();
const { protect, requireRole, requireVerified } = require('../middleware/auth.middleware');
const { uploadAvatar, uploadPortfolio } = require('../utils/cloudinary');
const {
  searchCreators, getCreatorProfile, getMyProfile,
  updateProfile, updateAvatar, addPortfolio, deletePortfolioItem, getEarnings
} = require('../controllers/creator.controller');

// Public
router.get('/search', searchCreators);
router.get('/profile/:id', getCreatorProfile);

// Protected - creators only
router.get('/me', protect, requireRole('creator'), getMyProfile);
router.put('/profile', protect, requireVerified, requireRole('creator'), updateProfile);
router.put('/avatar', protect, requireVerified, requireRole('creator'), uploadAvatar.single('avatar'), updateAvatar);
router.post('/portfolio', protect, requireVerified, requireRole('creator'), uploadPortfolio.single('media'), addPortfolio);
router.delete('/portfolio/:itemId', protect, requireVerified, requireRole('creator'), deletePortfolioItem);
router.get('/earnings', protect, requireRole('creator'), getEarnings);

module.exports = router;
