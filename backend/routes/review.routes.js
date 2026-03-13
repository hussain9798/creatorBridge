const express = require('express');
const router = express.Router();
const Review = require('../models/Review.model');
const Deal = require('../models/Deal.model');
const CreatorProfile = require('../models/CreatorProfile.model');
const { protect, requireVerified, requireRole } = require('../middleware/auth.middleware');

// @POST /api/reviews - brand leaves review after deal complete
router.post('/', protect, requireVerified, requireRole('brand'), async (req, res) => {
  try {
    const { dealId, rating, comment } = req.body;
    const deal = await Deal.findById(dealId);

    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });
    if (deal.brandId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied' });
    if (deal.status !== 'completed')
      return res.status(400).json({ success: false, message: 'Can only review completed deals' });

    const existing = await Review.findOne({ dealId });
    if (existing) return res.status(400).json({ success: false, message: 'Already reviewed this deal' });

    const review = await Review.create({ dealId, brandId: req.user._id, creatorId: deal.creatorId, rating, comment });

    // Update creator avg rating
    const allReviews = await Review.find({ creatorId: deal.creatorId });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await CreatorProfile.findOneAndUpdate({ userId: deal.creatorId }, { avgRating: Math.round(avgRating * 10) / 10, totalReviews: allReviews.length });

    res.status(201).json({ success: true, review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/reviews/creator/:creatorId
router.get('/creator/:creatorId', async (req, res) => {
  try {
    const reviews = await Review.find({ creatorId: req.params.creatorId })
      .populate('brandId', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
