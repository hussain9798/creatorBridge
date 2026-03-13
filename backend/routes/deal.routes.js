const express = require('express');
const router = express.Router();
const { protect, requireVerified } = require('../middleware/auth.middleware');
const { createDeal, getMyDeals, getDeal, acceptDeal, rejectDeal, submitWork, completeDeal, raiseDipute } = require('../controllers/deal.controller');

router.use(protect, requireVerified);

router.post('/', createDeal);
router.get('/', getMyDeals);
router.get('/:id', getDeal);
router.put('/:id/accept', acceptDeal);
router.put('/:id/reject', rejectDeal);
router.put('/:id/submit', submitWork);
router.put('/:id/complete', completeDeal);
router.put('/:id/dispute', raiseDipute);

module.exports = router;
