# CollabHub - Real-time Chat Feature

A real-time chat system built for hackathon with React, Socket.io, and Express.

## Features

- ✅ Join rooms using roomId
- ✅ Send & receive messages in real-time
- ✅ Show username + timestamp with each message
- ✅ Typing indicator ("someone is typing...")
- ✅ MongoDB message persistence - messages are saved and loaded when users join

## Tech Stack

- **Frontend**: React + Tailwind CSS + socket.io-client
- **Backend**: Node.js + Express + socket.io
- **Database**: MongoDB (via Mongoose) - automatically saves messages and loads chat history

## Quick Start

### Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

Server runs on `http://localhost:3001`

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

Frontend runs on `http://localhost:3000`

## Usage

1. Open the app in your browser (`http://localhost:3000`)
2. Enter your username and a room ID
3. Click "Join Room"
4. Start chatting! Open multiple tabs/windows with the same room ID to test real-time messaging

## Testing Real-time Features

1. Open the app in **multiple browser tabs/windows**
2. Join the **same room ID** in each tab with different usernames
3. Send messages - they should appear instantly in all tabs
4. Type in one tab - other tabs should show the typing indicator
5. Messages show username and timestamp

## MongoDB Integration

MongoDB persistence is **enabled by default**. Messages are automatically saved and loaded when users join a room.

### Setup MongoDB

1. **Install MongoDB** on your machine:
   - Windows: Download from [mongodb.com](https://www.mongodb.com/try/download/community)
   - macOS: `brew install mongodb-community`
   - Linux: Follow [MongoDB installation guide](https://www.mongodb.com/docs/manual/installation/)

2. **Start MongoDB**:
   ```bash
   # Windows (if installed as service, it starts automatically)
   # macOS/Linux:
   mongod
   ```

3. **Mongoose is already installed** via `npm install` in the server directory

4. **Default connection**: The server connects to `mongodb://localhost:27017/collabhub`

5. **Custom MongoDB URI**: Set environment variable:
   ```bash
   # Windows PowerShell
   $env:MONGODB_URI="mongodb://your-mongodb-uri/collabhub"
   
   # macOS/Linux
   export MONGODB_URI="mongodb://your-mongodb-uri/collabhub"
   ```

### Features

- ✅ Messages are automatically saved to MongoDB when sent
- ✅ When a user joins a room, the last 100 messages are loaded
- ✅ If MongoDB is unavailable, the server continues without persistence (graceful degradation)

## Project Structure

```
collabhub/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   └── ChatBox.jsx       # Main chat component
│   │   ├── pages/
│   │   │   └── Room.jsx          # Room join page
│   │   ├── api.js                # Socket.io client setup
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── server/
│   ├── models/
│   │   └── Message.js            # MongoDB model for message persistence
│   ├── server.js                 # Express + Socket.io backend
│   └── package.json
└── README.md
```

## Socket Events

### Client → Server
- `join_room` - Join a chat room
- `send_message` - Send a message to the room
- `typing_start` - User started typing
- `typing_stop` - User stopped typing

### Server → Client
- `receive_message` - New message received
- `typing_users` - Typing indicator update
- `user_joined` - User joined notification
- `room_update` - Room member count update
- `load_messages` - Previous messages loaded from MongoDB when joining a room

## Development Notes

- Clean, hackathon-ready code
- Functional components with React hooks
- Tailwind CSS for styling
- MongoDB integration for message persistence
- Graceful degradation if MongoDB is unavailable

