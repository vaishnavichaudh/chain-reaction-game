const express = require('express');
const User = require('../models/User');
const Friendship = require('../models/Friendship');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Search users by email
router.get('/search', authMiddleware, async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ error: 'Email query required' });
    }

    const users = await User.find({
      email: { $regex: email, $options: 'i' },
      _id: { $ne: req.userId }
    }).select('_id name email profileColor');

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send friend request
router.post('/request', authMiddleware, async (req, res) => {
  try {
    const { receiverId } = req.body;

    if (!receiverId) {
      return res.status(400).json({ error: 'Receiver ID required' });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check for existing friendship
    const existing = await Friendship.findOne({
      $or: [
        { sender: req.userId, receiver: receiverId },
        { sender: receiverId, receiver: req.userId }
      ]
    });

    if (existing) {
      return res.status(409).json({ error: 'Friendship request already exists' });
    }

    const friendship = new Friendship({
      sender: req.userId,
      receiver: receiverId
    });

    await friendship.save();

    res.status(201).json({ message: 'Friend request sent', friendship });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get pending friend requests
router.get('/requests', authMiddleware, async (req, res) => {
  try {
    const requests = await Friendship.find({
      receiver: req.userId,
      status: 'pending'
    }).populate('sender', '_id name email profileColor');

    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Accept friend request
router.post('/request/:requestId/accept', authMiddleware, async (req, res) => {
  try {
    const { requestId } = req.params;

    const friendship = await Friendship.findById(requestId);
    if (!friendship) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (friendship.receiver.toString() !== req.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    friendship.status = 'accepted';
    friendship.respondedAt = new Date();
    await friendship.save();

    res.json({ message: 'Friend request accepted', friendship });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get friends list
router.get('/list', authMiddleware, async (req, res) => {
  try {
    const friendships = await Friendship.find({
      $or: [
        { sender: req.userId, status: 'accepted' },
        { receiver: req.userId, status: 'accepted' }
      ]
    }).populate('sender receiver', '_id name email profileColor');

    const friends = friendships.map(f => 
      f.sender._id.toString() === req.userId ? f.receiver : f.sender
    );

    res.json(friends);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;