const Deal = require('../models/Deal.model');
const CreatorProfile = require('../models/CreatorProfile.model');
const BrandProfile = require('../models/BrandProfile.model');

const PLATFORM_FEE_PERCENT = parseInt(process.env.PLATFORM_FEE) || 10;

// @POST /api/deals - brand sends deal
const createDeal = async (req, res) => {
  try {
    const { creatorId, title, description, deliverables, deadline, amount } = req.body;

    const platformFee = Math.round((amount * PLATFORM_FEE_PERCENT) / 100);
    const creatorAmount = amount - platformFee;

    const deal = await Deal.create({
      brandId: req.user._id,
      creatorId,
      title,
      description,
      deliverables,
      deadline,
      amount,
      platformFee,
      creatorAmount,
    });

    res.status(201).json({ success: true, message: 'Deal sent to creator', deal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/deals - get my deals
const getMyDeals = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    const userId = req.user._id;
    const role = req.user.role;

    let filter = role === 'brand' ? { brandId: userId } : { creatorId: userId };
    if (status) filter.status = status;

    const deals = await Deal.find(filter)
      .populate('brandId', 'name avatar')
      .populate('creatorId', 'name avatar')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Deal.countDocuments(filter);
    res.json({ success: true, deals, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/deals/:id
const getDeal = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id)
      .populate('brandId', 'name avatar email')
      .populate('creatorId', 'name avatar email');
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });

    const userId = req.user._id.toString();
    if (deal.brandId._id.toString() !== userId && deal.creatorId._id.toString() !== userId && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Access denied' });

    res.json({ success: true, deal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/deals/:id/accept - creator
const acceptDeal = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });
    if (deal.creatorId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied' });
    if (deal.status !== 'pending')
      return res.status(400).json({ success: false, message: 'Deal cannot be accepted' });

    deal.status = 'accepted';
    await deal.save();
    res.json({ success: true, message: 'Deal accepted!', deal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/deals/:id/reject - creator
const rejectDeal = async (req, res) => {
  try {
    const { reason } = req.body;
    const deal = await Deal.findById(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });
    if (deal.creatorId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied' });
    if (deal.status !== 'pending')
      return res.status(400).json({ success: false, message: 'Deal cannot be rejected' });

    deal.status = 'rejected';
    deal.rejectionReason = reason || '';
    await deal.save();
    res.json({ success: true, message: 'Deal rejected', deal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/deals/:id/submit - creator submits work
const submitWork = async (req, res) => {
  try {
    const { submissionNote } = req.body;
    const deal = await Deal.findById(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });
    if (deal.creatorId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied' });
    if (deal.status !== 'in-progress')
      return res.status(400).json({ success: false, message: 'Deal must be in-progress to submit' });

    deal.status = 'submitted';
    deal.submissionNote = submissionNote || '';
    await deal.save();
    res.json({ success: true, message: 'Work submitted for review', deal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/deals/:id/complete - brand approves
const completeDeal = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });
    if (deal.brandId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied' });
    if (deal.status !== 'submitted')
      return res.status(400).json({ success: false, message: 'Deal must be submitted first' });

    deal.status = 'completed';
    deal.paymentStatus = 'released';
    await deal.save();

    // Update creator earnings
    await CreatorProfile.findOneAndUpdate(
      { userId: deal.creatorId },
      {
        $inc: { totalEarnings: deal.creatorAmount, availableBalance: deal.creatorAmount, completedDeals: 1 }
      }
    );

    // Update brand stats
    await BrandProfile.findOneAndUpdate(
      { userId: deal.brandId },
      { $inc: { totalSpent: deal.amount, completedDeals: 1 }, $inc: { activeDeals: -1 } }
    );

    res.json({ success: true, message: 'Deal completed! Payment released to creator.', deal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/deals/:id/dispute
const raiseDipute = async (req, res) => {
  try {
    const { reason } = req.body;
    const deal = await Deal.findById(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });

    const userId = req.user._id.toString();
    if (deal.brandId.toString() !== userId && deal.creatorId.toString() !== userId)
      return res.status(403).json({ success: false, message: 'Access denied' });

    deal.status = 'disputed';
    deal.disputeReason = reason;
    await deal.save();
    res.json({ success: true, message: 'Dispute raised. Admin will review.', deal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createDeal, getMyDeals, getDeal, acceptDeal, rejectDeal, submitWork, completeDeal, raiseDipute };
