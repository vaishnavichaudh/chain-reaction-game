const express = require('express');
const GameRoom = require('../models/GameRoom');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const ChainReactionGame = require('../game/ChainReactionGame');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
const activeGames = {}; // Store active game instances

// Create game room
router.post('/room/create', authMiddleware, async (req, res) => {
  try {
    const { roomName, maxPlayers } = req.body;

    if (!roomName || !maxPlayers) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (maxPlayers < 2 || maxPlayers > 8) {
      return res.status(400).json({ error: 'Max players must be between 2 and 8' });
    }

    const room = new GameRoom({
      roomName,
      maxPlayers,
      creator: req.userId,
      players: [{
        user: req.userId,
        status: 'joined'
      }]
    });

    await room.save();

    // Initialize game
    activeGames[room.roomId] = new ChainReactionGame(6, 9, maxPlayers);

    res.status(201).json({
      message: 'Room created',
      room: room.toObject(),
      roomId: room.roomId
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get room details
router.get('/room/:roomId', authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await GameRoom.findOne({ roomId })
      .populate('creator', '_id name email profileColor')
      .populate('players.user', '_id name email profileColor');

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    res.json(room);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Join room
router.post('/room/:roomId/join', authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await GameRoom.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Check if already in room
    const alreadyInRoom = room.players.some(p => p.user.toString() === req.userId);
    if (alreadyInRoom) {
      return res.status(409).json({ error: 'Already in room' });
    }

    // Check room capacity
    if (room.players.length >= room.maxPlayers) {
      return res.status(400).json({ error: 'Room is full' });
    }

    room.players.push({
      user: req.userId,
      status: 'joined'
    });

    await room.save();
    await room.populate('creator players.user', '_id name email profileColor');

    res.json({ message: 'Joined room', room });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start game
router.post('/room/:roomId/start', authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await GameRoom.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    if (room.creator.toString() !== req.userId) {
      return res.status(403).json({ error: 'Only room creator can start game' });
    }

    room.gameState.gameStatus = 'started';
    room.startedAt = new Date();
    room.gameState.currentTurn = 0;

    // Initialize scores
    room.players.forEach((player, index) => {
      room.gameState.scores[player.user.toString()] = 0;
    });

    await room.save();

    res.json({ message: 'Game started', room });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Make move
router.post('/room/:roomId/move', authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;
    const { row, col } = req.body;

    if (row === undefined || col === undefined) {
      return res.status(400).json({ error: 'Row and col required' });
    }

    const room = await GameRoom.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const game = activeGames[roomId];
    if (!game) {
      return res.status(400).json({ error: 'Game not initialized' });
    }

    // Make the move
    game.placeAtom(row, col, req.userId);
    const gameState = game.getGameState();

    room.gameState.board = gameState.board;
    room.gameState.scores = gameState.scores;
    room.gameState.moves.push({ player: req.userId, row, col, timestamp: new Date() });

    // Update turn
    room.gameState.currentTurn = (room.gameState.currentTurn + 1) % room.players.length;

    await room.save();

    res.json({ message: 'Move made', gameState, room });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Leave room
router.post('/room/:roomId/leave', authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await GameRoom.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    room.players = room.players.filter(p => p.user.toString() !== req.userId);

    if (room.players.length === 0) {
      await GameRoom.deleteOne({ roomId });
      delete activeGames[roomId];
    } else {
      await room.save();
    }

    res.json({ message: 'Left room' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;