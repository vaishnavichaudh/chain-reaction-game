const mongoose = require('mongoose');

const friendshipSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  respondedAt: Date
});

// Unique constraint: prevent duplicate requests
friendshipSchema.index({ sender: 1, receiver: 1 }, { unique: true });

module.exports = mongoose.model('Friendship', friendshipSchema);