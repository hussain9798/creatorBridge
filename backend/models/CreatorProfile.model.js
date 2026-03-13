const mongoose = require('mongoose');

const creatorProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  bio: { type: String, default: '' },
  niche: [{ type: String }],
  location: { type: String, default: '' },
  platforms: {
    instagram: { handle: String, followers: Number },
    youtube: { handle: String, subscribers: Number },
    twitter: { handle: String, followers: Number },
    tiktok: { handle: String, followers: Number },
  },
  rates: {
    post: { type: Number, default: 0 },
    reel: { type: Number, default: 0 },
    story: { type: Number, default: 0 },
    video: { type: Number, default: 0 },
    package: { type: Number, default: 0 },
  },
  portfolio: [{
    mediaUrl: String,
    publicId: String,
    title: String,
    description: String,
    platform: String,
  }],
  totalEarnings: { type: Number, default: 0 },
  availableBalance: { type: Number, default: 0 },
  avgRating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  isAvailable: { type: Boolean, default: true },
  completedDeals: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('CreatorProfile', creatorProfileSchema);
