const express = require('express');
const router = express.Router();
const { protect, requireVerified } = require('../middleware/auth.middleware');
const { createOrder, verifyPayment, getPaymentHistory } = require('../controllers/payment.controller');

router.use(protect, requireVerified);
router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.get('/history', getPaymentHistory);

module.exports = router;
