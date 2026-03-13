const Deal = require('../models/Deal.model');
const Payment = require('../models/Payment.model');
const BrandProfile = require('../models/BrandProfile.model');

// -------------------------------------------------------
// MOCK PAYMENT MODE — Razorpay API keys ki zaroorat nahi
// Jab real payment gateway add karna ho tab replace karna
// -------------------------------------------------------

// @POST /api/payment/create-order
const createOrder = async (req, res) => {
  try {
    const { dealId } = req.body;
    const deal = await Deal.findById(dealId);

    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });
    if (deal.brandId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied' });
    if (deal.status !== 'accepted')
      return res.status(400).json({ success: false, message: 'Deal must be accepted before payment' });
    if (deal.paymentStatus !== 'unpaid')
      return res.status(400).json({ success: false, message: 'Payment already made' });

    // Mock order ID generate karo
    const mockOrderId = `mock_order_${dealId}_${Date.now()}`;

    await Payment.create({
      dealId,
      brandId: deal.brandId,
      creatorId: deal.creatorId,
      amount: deal.amount,
      platformFee: deal.platformFee,
      creatorAmount: deal.creatorAmount,
      razorpayOrderId: mockOrderId,
      status: 'created',
    });

    deal.razorpayOrderId = mockOrderId;
    await deal.save();

    res.json({
      success: true,
      mockMode: true,
      orderId: mockOrderId,
      amount: deal.amount,
      deal,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/payment/verify
const verifyPayment = async (req, res) => {
  try {
    const { orderId, dealId } = req.body;

    // Mock mode — seedha payment confirm kar do
    const deal = await Deal.findByIdAndUpdate(dealId, {
      status: 'in-progress',
      paymentStatus: 'held',
      razorpayPaymentId: `mock_payment_${Date.now()}`,
    }, { new: true });

    await Payment.findOneAndUpdate(
      { razorpayOrderId: orderId },
      {
        razorpayPaymentId: `mock_pay_${Date.now()}`,
        status: 'held'
      }
    );

    await BrandProfile.findOneAndUpdate({ userId: deal.brandId }, { $inc: { activeDeals: 1 } });

    res.json({ success: true, message: 'Payment successful! Deal is now in progress.', deal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/payment/history
const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const role = req.user.role;

    const filter = role === 'brand' ? { brandId: userId } : { creatorId: userId };
    const payments = await Payment.find(filter)
      .populate('dealId', 'title status')
      .sort({ createdAt: -1 });

    res.json({ success: true, payments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createOrder, verifyPayment, getPaymentHistory };
