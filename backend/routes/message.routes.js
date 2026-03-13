const express = require('express');
const router = express.Router();
const { protect, requireVerified } = require('../middleware/auth.middleware');
const { getConversations, getMessages, sendMessage } = require('../controllers/message.controller');

router.use(protect, requireVerified);
router.get('/conversations', getConversations);
router.get('/:userId', getMessages);
router.post('/send', sendMessage);

module.exports = router;
