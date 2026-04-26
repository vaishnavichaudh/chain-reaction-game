import React, { useState, useContext, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import AuthContext from '../context/AuthContext';
import GameBoard from '../components/GameBoard';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

function GamePage() {
  const { roomId } = useParams();
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');

  useEffect(() => {
    fetchRoom();
  }, []);

  useEffect(() => {
    if (!room) return;

    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    newSocket.emit('join-room', { roomId, userId: user._id });

    newSocket.on('player-joined', (data) => {
      setRoom(prev => ({ ...prev, players: data.players }));
    });

    newSocket.on('board-updated', (data) => {
      setGameState(data);
    });

    newSocket.on('receive-message', (data) => {
      setMessages(prev => [...prev, data]);
    });

    return () => newSocket.close();
  }, [room]);

  const fetchRoom = async () => {
    try {
      const response = await fetch(`${API_URL}/api/game/room/${roomId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      setRoom(data);
      setGameState({ board: data.gameState.board, scores: data.gameState.scores });
    } catch (err) {
      setError('Failed to load room');
    } finally {
      setLoading(false);
    }
  };

  const handleMove = async (row, col) => {
    try {
      const response = await fetch(`${API_URL}/api/game/room/${roomId}/move`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ row, col })
      });

      const data = await response.json();
      if (socket) {
        socket.emit('make-move', { roomId, row, col, userId: user._id });
      }
    } catch (err) {
      setError('Failed to make move');
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (socket && messageText) {
      socket.emit('send-message', {
        roomId,
        message: messageText,
        userId: user._id,
        userName: user.name
      });
      setMessageText('');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="game-page">
      <header className="game-header">
        <h2>{room?.roomName}</h2>
        <button onClick={() => navigate('/')}>Leave Game</button>
      </header>

      <div className="game-container">
        <div className="board-section">
          {gameState && (
            <GameBoard
              board={gameState.board}
              onMove={handleMove}
              currentPlayer={user._id}
            />
          )}
        </div>

        <div className="sidebar">
          <div className="scores">
            <h3>Scores</h3>
            {room?.players.map(player => (
              <div key={player.user._id} className="score-item">
                <span style={{ color: player.user.profileColor }}>●</span>
                <span>{player.user.name}: {gameState?.scores[player.user._id] || 0}</span>
              </div>
            ))}
          </div>

          <div className="players">
            <h3>Players ({room?.players.length}/{room?.maxPlayers})</h3>
            {room?.players.map(player => (
              <div key={player.user._id} className="player-item">
                <span style={{ color: player.user.profileColor }}>●</span>
                <span>{player.user.name}</span>
                <span className="status">{player.status}</span>
              </div>
            ))}
          </div>

          <div className="chat">
            <h3>Chat</h3>
            <div className="messages">
              {messages.map((msg, idx) => (
                <div key={idx} className="message">
                  <strong>{msg.userName}:</strong> {msg.message}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage}>
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Type a message..."
              />
              <button type="submit">Send</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GamePage;