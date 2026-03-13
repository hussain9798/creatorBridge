const Message = require('../models/Message.model');
const User = require('../models/User.model');

// @GET /api/messages/conversations
const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    const messages = await Message.aggregate([
      { $match: { $or: [{ senderId: userId }, { receiverId: userId }] } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [{ $eq: ['$senderId', userId] }, '$receiverId', '$senderId']
          },
          lastMessage: { $first: '$$ROOT' }
        }
      },
      { $limit: 20 }
    ]);

    // Populate user details
    const populated = await Promise.all(
      messages.map(async (m) => {
        const user = await User.findById(m._id).select('name avatar role');
        const unread = await Message.countDocuments({ senderId: m._id, receiverId: userId, isRead: false });
        return { user, lastMessage: m.lastMessage, unreadCount: unread };
      })
    );

    res.json({ success: true, conversations: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/messages/:userId
const getMessages = async (req, res) => {
  try {
    const myId = req.user._id;
    const otherId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: otherId },
        { senderId: otherId, receiverId: myId }
      ]
    }).sort({ createdAt: 1 });

    // Mark as read
    await Message.updateMany(
      { senderId: otherId, receiverId: myId, isRead: false },
      { isRead: true }
    );

    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/messages/send
const sendMessage = async (req, res) => {
  try {
    const { receiverId, content, dealId } = req.body;
    if (!receiverId || !content)
      return res.status(400).json({ success: false, message: 'Receiver and content required' });

    const message = await Message.create({
      senderId: req.user._id,
      receiverId,
      content,
      dealId: dealId || null,
    });

    res.status(201).json({ success: true, message });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getConversations, getMessages, sendMessage };
