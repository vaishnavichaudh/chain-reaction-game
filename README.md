# Chain Reaction - Distributed Multiplayer Game

A real-time multiplayer Chain Reaction game built with Node.js, Express, Socket.IO, React, and MongoDB.

## Features

✅ **User Authentication**
- Email signup with OTP verification
- Secure password-based login
- JWT token authentication

✅ **Friend System**
- Search users by email
- Send/receive friend requests
- Accept friend requests
- View friends list

✅ **Game Rooms**
- Create rooms with 2-8 players
- Join rooms via unique room IDs
- Real-time player tracking

✅ **Real-time Multiplayer**
- WebSocket communication via Socket.IO
- Instant board state synchronization
- Turn-based gameplay
- In-game chat

✅ **Chain Reaction Game Logic**
- 6x9 game board
- Critical mass mechanics (corner=2, edge=3, center=4)
- Explosion and chain reaction handling
- Score tracking per player
- Color-coded players

✅ **Multi-device Support**
- Mobile and desktop compatible
- Cross-network gameplay
- Internet-based communication

## Tech Stack

**Backend:**
- Node.js
- Express.js
- Socket.IO
- MongoDB
- JWT Authentication
- Bcryptjs (Password hashing)
- Nodemailer (Email OTP)

**Frontend:**
- React 18
- React Router v6
- Socket.IO Client
- CSS3 (Responsive design)

## Installation

### Prerequisites
- Node.js (v14+)
- MongoDB (local or cloud)
- npm or yarn

### Server Setup

```bash
cd server
npm install

# Create .env file
cp .env.example .env

# Configure environment variables in .env
# MONGODB_URI=mongodb://localhost:27017/chain-reaction
# JWT_SECRET=your-secret-key
# EMAIL_USER=your-email@gmail.com
# EMAIL_PASS=your-app-password
# CLIENT_URL=http://localhost:3000

# Start development server
npm run dev
```

### Client Setup

```bash
cd client
npm install

# Create .env file
cp .env.example .env

# Configure environment variables in .env
# REACT_APP_API_URL=http://localhost:5000
# REACT_APP_SOCKET_URL=http://localhost:5000

# Start development server
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/verify-otp` - Verify email with OTP
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

### Friends
- `GET /api/friends/search?email=...` - Search users by email
- `POST /api/friends/request` - Send friend request
- `GET /api/friends/requests` - Get pending requests
- `POST /api/friends/request/:id/accept` - Accept request
- `GET /api/friends/list` - Get friends list

### Game
- `POST /api/game/room/create` - Create game room
- `GET /api/game/room/:roomId` - Get room details
- `POST /api/game/room/:roomId/join` - Join room
- `POST /api/game/room/:roomId/start` - Start game
- `POST /api/game/room/:roomId/move` - Make game move
- `POST /api/game/room/:roomId/leave` - Leave room

## Socket.IO Events

**Client → Server:**
- `join-room` - Join a game room
- `make-move` - Make a game move
- `send-message` - Send chat message

**Server → Client:**
- `player-joined` - Player joined room
- `board-updated` - Board state updated
- `receive-message` - Chat message received

## Game Rules

1. **Board**: 6 rows × 9 columns grid
2. **Critical Mass**:
   - Corner cells: 2 atoms
   - Edge cells: 3 atoms
   - Center cells: 4 atoms
3. **Explosion**: When atoms exceed critical mass, they split to neighbors
4. **Chain Reactions**: Explosions can trigger more explosions
5. **Win Condition**: Player with most atoms when board stabilizes wins

## Usage Example

1. **Signup**
   - Navigate to `/signup`
   - Enter name, email, password
   - Verify OTP sent to email

2. **Login**
   - Navigate to `/login`
   - Enter email and password

3. **Add Friends**
   - Go to `/friends`
   - Search user by email
   - Send friend request

4. **Create Game Room**
   - Click "Create Game Room"
   - Enter room name and max players (2-8)
   - Invite friends or share room ID

5. **Play Game**
   - Players join the room
   - Start game when all players ready
   - Click cells to place atoms
   - Chain reactions happen automatically
   - Highest score wins

## Project Structure

```
chain-reaction-game/
├── server/
│   ├── models/
│   │   ├── User.js
│   │   ├── Friendship.js
│   │   └── GameRoom.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── friends.js
│   │   └── game.js
│   ├── game/
│   │   └── ChainReactionGame.js
│   ├── middleware/
│   │   └── auth.js
│   ├── sockets/
│   │   └── socketHandler.js
│   ├── index.js
│   └── package.json
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── FriendsPage.jsx
│   │   │   └── GamePage.jsx
│   │   ├── components/
│   │   │   ├── GameBoard.jsx
│   │   │   └── GameBoard.css
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   └── .env.example
├── .gitignore
└── README.md
```

## Deployment

### Deploy to Heroku

```bash
# Install Heroku CLI
# Login to Heroku
heroku login

# Create app
heroku create chain-reaction-game

# Set environment variables
heroku config:set JWT_SECRET=your-secret
heroku config:set MONGODB_URI=your-mongodb-url
heroku config:set EMAIL_USER=your-email
heroku config:set EMAIL_PASS=your-password

# Deploy
git push heroku main
```

## Future Enhancements

- [ ] Push notifications for game invites
- [ ] Player rankings and leaderboard
- [ ] Spectator mode
- [ ] Game replay system
- [ ] AI opponent
- [ ] Tournament mode
- [ ] Mobile app (React Native)
- [ ] WebRTC for voice chat

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please create an issue in the GitHub repository.
