const BrandProfile = require('../models/BrandProfile.model');

// @GET /api/brand/me
const getMyProfile = async (req, res) => {
  try {
    const profile = await BrandProfile.findOne({ userId: req.user._id }).populate('userId', 'name email avatar');
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/brand/profile
const updateProfile = async (req, res) => {
  try {
    const { companyName, website, industry, description } = req.body;
    const profile = await BrandProfile.findOneAndUpdate(
      { userId: req.user._id },
      { companyName, website, industry, description },
      { new: true }
    );
    res.json({ success: true, message: 'Brand profile updated', profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/brand/logo
const updateLogo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const profile = await BrandProfile.findOneAndUpdate(
      { userId: req.user._id },
      { logo: req.file.path, logoPublicId: req.file.filename },
      { new: true }
    );
    res.json({ success: true, message: 'Logo updated', logo: req.file.path });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/brand/profile/:id - public
const getBrandProfile = async (req, res) => {
  try {
    const profile = await BrandProfile.findOne({ userId: req.params.id }).populate('userId', 'name email avatar');
    if (!profile) return res.status(404).json({ success: false, message: 'Brand not found' });
    res.json({ success: true, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getMyProfile, updateProfile, updateLogo, getBrandProfile };
