const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema({
  brandId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  deliverables: [{ type: String }],
  deadline: { type: Date, required: true },
  amount: { type: Number, required: true },
  platformFee: { type: Number, default: 0 },
  creatorAmount: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in-progress', 'submitted', 'completed', 'disputed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'held', 'released', 'refunded'],
    default: 'unpaid'
  },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  submissionNote: { type: String, default: '' },
  submissionFiles: [{ type: String }],
  disputeReason: { type: String, default: '' },
  disputeResolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Deal', dealSchema);
