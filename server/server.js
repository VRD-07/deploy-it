require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const Room = require('./models/Room');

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

// AI Summary routes
const summaryRoutes = require('./ai-summary/summaryRoutes');
app.use('/api', summaryRoutes);

// Task routes
const taskRoutes = require('./routes/taskRoutes');
app.use('/api', taskRoutes);

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/collabhub';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected successfully');
    startServer();
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    console.log('⚠️  Server will start without MongoDB. Some features may not work.');
    console.log('💡 To connect to MongoDB, ensure MongoDB is running or set MONGODB_URI environment variable');
    startServer();
  });

function startServer() {
  const PORT = process.env.PORT || 3001;
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Socket.io server ready for connections`);
  });
}

// Store typing users per room: { roomId: { userId: username } }
const typingUsers = {};

// Store active socket connections per room: { roomId: Set<socketId> }
const activeConnections = {};

// Generate unique 6-digit room code
const generateRoomCode = async () => {
  let code;
  let exists = true;
  do {
    code = Math.floor(100000 + Math.random() * 900000).toString();
    exists = await Room.findOne({ roomCode: code });
  } while (exists); // Ensure uniqueness in database
  return code;
};

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Create a new room
  socket.on('create_room', async ({ username, uid }, callback) => {
    try {
      if (!username || !username.trim()) {
        if (callback && typeof callback === 'function') {
          callback({ error: 'Username is required' });
        }
        return;
      }

      if (mongoose.connection.readyState !== 1) {
        console.error('MongoDB not connected. Cannot create room.');
        if (callback && typeof callback === 'function') {
          callback({ error: 'Database connection not available. Please ensure MongoDB is running.' });
        }
        return;
      }

      const roomCode = await generateRoomCode();
      const roomId = new mongoose.Types.ObjectId().toString();
      
      // Create room in MongoDB
      const room = new Room({
        _id: new mongoose.Types.ObjectId(roomId),
        roomCode,
        members: [{
          name: username,
          uid: uid || socket.id
        }],
        tasks: [],
        messages: [],
        aiSummaries: []
      });

      await room.save();
      
      console.log(`Room created: ${roomId} with code ${roomCode} by ${username}`);
      
      // Return room code and ID to creator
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
  socket.on('validate_room_code', async ({ roomCode }, callback) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        callback({ success: false, message: 'Database connection not available' });
        return;
      }

      const room = await Room.findOne({ roomCode });
      if (room) {
        callback({ success: true, roomId: room._id.toString(), roomCode });
      } else {
        callback({ success: false, message: 'Invalid room code' });
      }
    } catch (error) {
      console.error('Error validating room code:', error);
      callback({ success: false, message: 'Error validating room code' });
    }
  });

  // Join a room
  socket.on('join_room', async ({ roomId, username, uid }) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        console.error('Database connection not available');
        return;
      }

      // Check if user is already in this room (prevent duplicate joins)
      if (activeConnections[roomId]?.has(socket.id)) {
        console.log(`User ${username} (${socket.id}) already in room: ${roomId}, skipping duplicate join`);
        return;
      }

      // Find room in MongoDB
      const room = await Room.findById(roomId);
      if (!room) {
        console.error(`Room ${roomId} not found`);
        return;
      }

      // Check if user is already a member
      const userUid = uid || socket.id;
      const isExistingMember = room.members.some(m => m.uid === userUid);

      // Add user to room members if not already a member
      if (!isExistingMember) {
        room.members.push({
          name: username,
          uid: userUid
        });
        await room.save();
      }
    
      socket.join(roomId);
    
      // Track active socket connections
      if (!activeConnections[roomId]) {
        activeConnections[roomId] = new Set();
      }
      activeConnections[roomId].add(socket.id);
    
      console.log(`User ${username} (${socket.id}) joined room: ${roomId}`);
    
      // Load previous messages from room
      const previousMessages = room.messages
        .slice(-100) // Get last 100 messages
        .map(msg => ({
          username: msg.sender,
          message: msg.text,
          timestamp: msg.time.toISOString()
        }));

      // Send previous messages to the newly joined user
      socket.emit('load_messages', previousMessages);
    
      // Notify others in the room (not the user who joined)
      socket.to(roomId).emit('user_joined', {
        username,
        message: `${username} joined the room`,
        timestamp: new Date().toISOString()
      });

      // Send room member count
      const memberCount = activeConnections[roomId]?.size || 0;
      io.to(roomId).emit('room_update', { memberCount });
    } catch (error) {
      console.error('Error joining room:', error);
    }
  });

  // Handle sending messages
  socket.on('send_message', async ({ roomId, username, message }) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        console.error('Database connection not available');
        return;
      }

      // Find room and add message
      const room = await Room.findById(roomId);
      if (!room) {
        console.error(`Room ${roomId} not found`);
        return;
      }

      // Add message to room
      room.messages.push({
        sender: username,
        text: message,
        time: new Date()
      });

      await room.save();

      const messageData = {
        username,
        message,
        timestamp: new Date().toISOString()
      };

      // Broadcast to all users in the room (including sender)
      io.to(roomId).emit('receive_message', messageData);
      console.log(`Message sent in room ${roomId} by ${username}: ${message}`);
    } catch (error) {
      console.error('Error saving message to MongoDB:', error);
    }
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
    
    // Clean up room connections and typing indicators
    Object.keys(activeConnections).forEach(roomId => {
      if (activeConnections[roomId]?.has(socket.id)) {
        activeConnections[roomId].delete(socket.id);
        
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
        const memberCount = activeConnections[roomId]?.size || 0;
        io.to(roomId).emit('room_update', { memberCount });

        // Clean up empty connections
        if (memberCount === 0) {
          delete activeConnections[roomId];
        }
      }
    });
  });
});

