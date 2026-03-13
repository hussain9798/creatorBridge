const mongoose = require('mongoose');

const brandProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  companyName: { type: String, required: true },
  website: { type: String, default: '' },
  industry: { type: String, default: '' },
  description: { type: String, default: '' },
  logo: { type: String, default: '' },
  logoPublicId: { type: String, default: '' },
  totalSpent: { type: Number, default: 0 },
  activeDeals: { type: Number, default: 0 },
  completedDeals: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('BrandProfile', brandProfileSchema);
