const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const Message = require('./models/Message');

const app = express();
const server = http.createServer(app);

// Configure CORS for Socket.io
const io = new Server(server, {
  cors: {
    origin: '*', // In production, specify your frontend URL
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/collabhub';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected successfully');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    console.log('Continuing without MongoDB...');
  });

// Store typing users per room: { roomId: { userId: username } }
const typingUsers = {};

// Store room members: { roomId: Set<socketId> }
const roomMembers = {};

// Store room codes: { roomCode: roomId }
const roomCodes = {};

// Store room creators: { roomId: username }
const roomCreators = {};

// Generate unique 6-digit room code
const generateRoomCode = () => {
  let code;
  do {
    code = Math.floor(100000 + Math.random() * 900000).toString();
  } while (roomCodes[code]); // Ensure uniqueness
  return code;
};

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Create a new room
  socket.on('create_room', ({ username }, callback) => {
    try {
      if (!username || !username.trim()) {
        if (callback && typeof callback === 'function') {
          callback({ error: 'Username is required' });
        }
        return;
      }

      const roomCode = generateRoomCode();
      const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Store mapping
      roomCodes[roomCode] = roomId;
      roomCreators[roomId] = username;
      
      console.log(`Room created: ${roomId} with code ${roomCode} by ${username}`);
      
      // Return room code to creator
      if (callback && typeof callback === 'function') {
        callback({ roomCode, roomId });
      } else {
        console.error('No callback provided for create_room');
      }
    } catch (error) {
      console.error('Error creating room:', error);
      if (callback && typeof callback === 'function') {
        callback({ error: 'Failed to create room' });
      }
    }
  });

  // Validate room code and get room ID
  socket.on('validate_room_code', ({ roomCode }, callback) => {
    const roomId = roomCodes[roomCode];
    if (roomId) {
      callback({ success: true, roomId, roomCode });
    } else {
      callback({ success: false, message: 'Invalid room code' });
    }
  });

  // Join a room
  socket.on('join_room', async ({ roomId, username }) => {
    // Check if user is already in this room (prevent duplicate joins)
    if (roomMembers[roomId]?.has(socket.id)) {
      console.log(`User ${username} (${socket.id}) already in room: ${roomId}, skipping duplicate join`);
      return;
    }
    
    socket.join(roomId);
    
    // Track room membership
    if (!roomMembers[roomId]) {
      roomMembers[roomId] = new Set();
    }
    roomMembers[roomId].add(socket.id);
    
    console.log(`User ${username} (${socket.id}) joined room: ${roomId}`);
    
    // Load previous messages from MongoDB
    try {
      if (mongoose.connection.readyState === 1) {
        const previousMessages = await Message.find({ roomId })
          .sort({ timestamp: 1 })
          .limit(100) // Load last 100 messages
          .lean();

        // Send previous messages to the newly joined user
        socket.emit('load_messages', previousMessages.map(msg => ({
          username: msg.username,
          message: msg.message,
          timestamp: msg.timestamp.toISOString(),
          socketId: msg.socketId
        })));
      }
    } catch (error) {
      console.error('Error loading previous messages:', error);
    }
    
    // Notify others in the room (not the user who joined)
    socket.to(roomId).emit('user_joined', {
      username,
      message: `${username} joined the room`,
      timestamp: new Date().toISOString()
    });

    // Send room member count
    const memberCount = roomMembers[roomId]?.size || 0;
    io.to(roomId).emit('room_update', { memberCount });
  });

  // Handle sending messages
  socket.on('send_message', async ({ roomId, username, message }) => {
    const messageData = {
      username,
      message,
      timestamp: new Date().toISOString(),
      socketId: socket.id
    };

    // Save message to MongoDB
    try {
      if (mongoose.connection.readyState === 1) {
        const savedMessage = new Message({
          roomId,
          username,
          message,
          timestamp: new Date(),
          socketId: socket.id
        });
        await savedMessage.save();
      }
    } catch (error) {
      console.error('Error saving message to MongoDB:', error);
    }

    // Broadcast to all users in the room (including sender)
    io.to(roomId).emit('receive_message', messageData);
    console.log(`Message sent in room ${roomId} by ${username}: ${message}`);
  });

  // Handle typing indicator
  socket.on('typing_start', ({ roomId, username }) => {
    // Initialize typing users for room if needed
    if (!typingUsers[roomId]) {
      typingUsers[roomId] = {};
    }
    
    typingUsers[roomId][socket.id] = username;
    
    // Notify others in the room (not the sender)
    socket.to(roomId).emit('typing_users', {
      users: Object.values(typingUsers[roomId]).filter(name => name !== username),
      isTyping: true
    });
  });

  socket.on('typing_stop', ({ roomId, username }) => {
    if (typingUsers[roomId]) {
      delete typingUsers[roomId][socket.id];
      
      // Notify others in the room
      const remainingTyping = Object.values(typingUsers[roomId]);
      socket.to(roomId).emit('typing_users', {
        users: remainingTyping,
        isTyping: remainingTyping.length > 0
      });

      // Clean up if no one is typing
      if (remainingTyping.length === 0) {
        delete typingUsers[roomId];
      }
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    
    // Clean up room memberships and typing indicators
    Object.keys(roomMembers).forEach(roomId => {
      if (roomMembers[roomId]?.has(socket.id)) {
        roomMembers[roomId].delete(socket.id);
        
        // Clean up typing indicator
        if (typingUsers[roomId]) {
          delete typingUsers[roomId][socket.id];
          const remainingTyping = Object.values(typingUsers[roomId]);
          
          if (remainingTyping.length === 0) {
            delete typingUsers[roomId];
          } else {
            // Notify others that this user stopped typing
            socket.to(roomId).emit('typing_users', {
              users: remainingTyping,
              isTyping: true
            });
          }
        }

        // Update member count
        const memberCount = roomMembers[roomId]?.size || 0;
        io.to(roomId).emit('room_update', { memberCount });

        // Clean up empty rooms
        if (memberCount === 0) {
          delete roomMembers[roomId];
        }
      }
    });
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Socket.io server ready for connections`);
});

