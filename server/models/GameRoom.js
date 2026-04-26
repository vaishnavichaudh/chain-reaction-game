const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const gameRoomSchema = new mongoose.Schema({
  roomId: {
    type: String,
    default: uuidv4,
    unique: true
  },
  roomName: String,
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  maxPlayers: {
    type: Number,
    min: 2,
    max: 8,
    default: 2
  },
  players: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      status: {
        type: String,
        enum: ['joined', 'ready', 'playing', 'spectating', 'left'],
        default: 'joined'
      },
      joinedAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
  gameState: {
    board: Array,
    currentTurn: Number,
    gameStatus: {
      type: String,
      enum: ['waiting', 'started', 'finished'],
      default: 'waiting'
    },
    scores: {},
    moves: Array
  },
  boardDimensions: {
    rows: { type: Number, default: 6 },
    cols: { type: Number, default: 9 }
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  startedAt: Date,
  endedAt: Date
});

module.exports = mongoose.model('GameRoom', gameRoomSchema);