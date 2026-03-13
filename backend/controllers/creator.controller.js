const CreatorProfile = require('../models/CreatorProfile.model');
const User = require('../models/User.model');
const { deleteFromCloudinary } = require('../utils/cloudinary');

// @GET /api/creator/search - public
const searchCreators = async (req, res) => {
  try {
    const { niche, minFollowers, maxRate, minRate, page = 1, limit = 12 } = req.query;
    const skip = (page - 1) * limit;

    let filter = { isAvailable: true };
    if (niche) filter.niche = { $in: [niche] };
    if (minFollowers) filter['platforms.instagram.followers'] = { $gte: parseInt(minFollowers) };
    if (minRate) filter['rates.post'] = { ...filter['rates.post'], $gte: parseInt(minRate) };
    if (maxRate) filter['rates.post'] = { ...filter['rates.post'], $lte: parseInt(maxRate) };

    const creators = await CreatorProfile.find(filter)
      .populate('userId', 'name avatar email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ avgRating: -1, completedDeals: -1 });

    const total = await CreatorProfile.countDocuments(filter);

    res.json({ success: true, creators, total, pages: Math.ceil(total / limit), currentPage: parseInt(page) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/creator/profile/:id - public
const getCreatorProfile = async (req, res) => {
  try {
    const profile = await CreatorProfile.findOne({ userId: req.params.id })
      .populate('userId', 'name avatar email createdAt');
    if (!profile) return res.status(404).json({ success: false, message: 'Creator not found' });
    res.json({ success: true, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/creator/me - protected
const getMyProfile = async (req, res) => {
  try {
    const profile = await CreatorProfile.findOne({ userId: req.user._id })
      .populate('userId', 'name avatar email');
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/creator/profile - protected
const updateProfile = async (req, res) => {
  try {
    const { bio, niche, location, platforms, rates, isAvailable } = req.body;
    const profile = await CreatorProfile.findOneAndUpdate(
      { userId: req.user._id },
      { bio, niche, location, platforms, rates, isAvailable },
      { new: true, runValidators: true }
    );
    res.json({ success: true, message: 'Profile updated', profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/creator/avatar - protected
const updateAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    await User.findByIdAndUpdate(req.user._id, { avatar: req.file.path });
    res.json({ success: true, message: 'Avatar updated', avatarUrl: req.file.path });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/creator/portfolio - protected
const addPortfolio = async (req, res) => {
  try {
    const { title, description, platform } = req.body;
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const portfolioItem = {
      mediaUrl: req.file.path,
      publicId: req.file.filename,
      title,
      description,
      platform,
    };

    const profile = await CreatorProfile.findOneAndUpdate(
      { userId: req.user._id },
      { $push: { portfolio: portfolioItem } },
      { new: true }
    );
    res.json({ success: true, message: 'Portfolio item added', profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @DELETE /api/creator/portfolio/:itemId - protected
const deletePortfolioItem = async (req, res) => {
  try {
    const profile = await CreatorProfile.findOne({ userId: req.user._id });
    const item = profile.portfolio.id(req.params.itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Portfolio item not found' });

    if (item.publicId) await deleteFromCloudinary(item.publicId);

    profile.portfolio.pull({ _id: req.params.itemId });
    await profile.save();
    res.json({ success: true, message: 'Portfolio item deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/creator/earnings - protected
const getEarnings = async (req, res) => {
  try {
    const profile = await CreatorProfile.findOne({ userId: req.user._id });
    res.json({ success: true, totalEarnings: profile.totalEarnings, availableBalance: profile.availableBalance });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { searchCreators, getCreatorProfile, getMyProfile, updateProfile, updateAvatar, addPortfolio, deletePortfolioItem, getEarnings };
