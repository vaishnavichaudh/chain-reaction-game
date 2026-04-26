const ChainReactionGame = require('../game/ChainReactionGame');
const GameRoom = require('../models/GameRoom');

const activeGames = {};

module.exports = function(io) {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join room
    socket.on('join-room', async (data) => {
      const { roomId, userId } = data;
      socket.join(roomId);

      // Get room data
      const room = await GameRoom.findOne({ roomId }).populate('players.user', '_id name email profileColor');
      
      if (room) {
        io.to(roomId).emit('player-joined', {
          players: room.players,
          totalPlayers: room.players.length,
          maxPlayers: room.maxPlayers
        });
      }
    });

    // Game move
    socket.on('make-move', async (data) => {
      const { roomId, row, col, userId } = data;

      if (!activeGames[roomId]) {
        activeGames[roomId] = new ChainReactionGame(6, 9, 2);
      }

      const game = activeGames[roomId];
      game.placeAtom(row, col, userId);
      const gameState = game.getGameState();

      // Save to database
      const room = await GameRoom.findOne({ roomId });
      if (room) {
        room.gameState.board = gameState.board;
        room.gameState.scores = gameState.scores;
        room.gameState.currentTurn = (room.gameState.currentTurn + 1) % room.players.length;
        await room.save();
      }

      io.to(roomId).emit('board-updated', {
        board: gameState.board,
        scores: gameState.scores,
        currentTurn: room.gameState.currentTurn,
        lastMove: { row, col, player: userId }
      });
    });

    // Chat message
    socket.on('send-message', (data) => {
      const { roomId, message, userId, userName } = data;
      io.to(roomId).emit('receive-message', {
        userId,
        userName,
        message,
        timestamp: new Date()
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};