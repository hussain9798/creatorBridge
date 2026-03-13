const express = require('express');
const router = express.Router();
const User = require('../models/User.model');
const Deal = require('../models/Deal.model');
const Payment = require('../models/Payment.model');
const CreatorProfile = require('../models/CreatorProfile.model');
const { protect, requireRole } = require('../middleware/auth.middleware');

// All admin routes protected
router.use(protect, requireRole('admin'));

// @GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: { $ne: 'admin' } });
    const totalCreators = await User.countDocuments({ role: 'creator' });
    const totalBrands = await User.countDocuments({ role: 'brand' });
    const totalDeals = await Deal.countDocuments();
    const completedDeals = await Deal.countDocuments({ status: 'completed' });
    const disputedDeals = await Deal.countDocuments({ status: 'disputed' });
    const totalRevenue = await Payment.aggregate([
      { $match: { status: { $in: ['held', 'released'] } } },
      { $group: { _id: null, total: { $sum: '$amount' }, fees: { $sum: '$platformFee' } } }
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers, totalCreators, totalBrands,
        totalDeals, completedDeals, disputedDeals,
        totalRevenue: totalRevenue[0]?.total || 0,
        platformEarnings: totalRevenue[0]?.fees || 0,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const filter = role ? { role } : { role: { $ne: 'admin' } };
    const users = await User.find(filter).select('-password -otp -otpExpiry -refreshToken')
      .skip((page - 1) * limit).limit(parseInt(limit)).sort({ createdAt: -1 });
    const total = await User.countDocuments(filter);
    res.json({ success: true, users, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/admin/users/:id/ban
router.put('/users/:id/ban', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    res.json({ success: true, message: 'User banned', user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/admin/users/:id/unban
router.put('/users/:id/unban', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true });
    res.json({ success: true, message: 'User unbanned', user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/admin/disputes
router.get('/disputes', async (req, res) => {
  try {
    const disputes = await Deal.find({ status: 'disputed' })
      .populate('brandId', 'name email avatar')
      .populate('creatorId', 'name email avatar')
      .sort({ updatedAt: -1 });
    res.json({ success: true, disputes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/admin/disputes/:id/resolve
router.put('/disputes/:id/resolve', async (req, res) => {
  try {
    const { resolution } = req.body; // 'release' | 'refund'
    const deal = await Deal.findById(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });

    if (resolution === 'release') {
      deal.status = 'completed';
      deal.paymentStatus = 'released';
      await CreatorProfile.findOneAndUpdate({ userId: deal.creatorId }, { $inc: { totalEarnings: deal.creatorAmount, availableBalance: deal.creatorAmount } });
    } else {
      deal.status = 'cancelled';
      deal.paymentStatus = 'refunded';
    }
    deal.disputeResolvedBy = req.user._id;
    await deal.save();

    await Payment.findOneAndUpdate({ dealId: deal._id }, { status: resolution === 'release' ? 'released' : 'refunded' });

    res.json({ success: true, message: `Dispute resolved: ${resolution}`, deal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/admin/deals
router.get('/deals', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const deals = await Deal.find(filter)
      .populate('brandId', 'name email')
      .populate('creatorId', 'name email')
      .skip((page - 1) * limit).limit(parseInt(limit))
      .sort({ createdAt: -1 });
    const total = await Deal.countDocuments(filter);
    res.json({ success: true, deals, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
