const express = require('express');
const router = express.Router();
const { protect, requireRole, requireVerified } = require('../middleware/auth.middleware');
const { uploadLogo } = require('../utils/cloudinary');
const { getMyProfile, updateProfile, updateLogo, getBrandProfile } = require('../controllers/brand.controller');

router.get('/profile/:id', getBrandProfile);
router.get('/me', protect, requireRole('brand'), getMyProfile);
router.put('/profile', protect, requireVerified, requireRole('brand'), updateProfile);
router.put('/logo', protect, requireVerified, requireRole('brand'), uploadLogo.single('logo'), updateLogo);

module.exports = router;
