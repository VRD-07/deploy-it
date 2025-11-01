# 🚀 CollabHub - Complete Hackathon Collaboration Platform

A comprehensive real-time collaboration platform built for hackathons with **React**, **Socket.io**, **Express**, **MongoDB**, and **AI Integration**.

## ✨ Features

### 💬 Real-Time Chat
- ✅ Instant messaging with real-time sync
- ✅ Typing indicators ("someone is typing...")
- ✅ Message history with timestamps
- ✅ Multiple users in same room
- ✅ MongoDB message persistence

### 📋 Task Management
- ✅ Create, update, delete tasks
- ✅ Assign tasks to team members
- ✅ Track task status (pending/in-progress/completed)
- ✅ Full CRUD operations
- ✅ Real-time UI updates

### 🤖 AI-Powered Summaries
- ✅ Generate daily progress summaries
- ✅ Analyze team chat and tasks
- ✅ Provide actionable next steps
- ✅ Context-aware recommendations
- ✅ Summary history tracking

### 🎨 Modern UI/UX
- ✅ Clean, responsive design
- ✅ Tabbed navigation (Chat/Tasks/AI Summary)
- ✅ Real-time updates
- ✅ Mobile-friendly interface
- ✅ Professional Tailwind CSS styling

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React + Tailwind CSS + Socket.io-client + Axios |
| **Backend** | Node.js + Express + Socket.io |
| **Database** | MongoDB (via Mongoose) |
| **AI** | DeepSeek AI via OpenRouter |
| **Deployment** | Ready for Vercel/Render/MongoDB Atlas |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (optional for basic testing)
- OpenRouter API key (optional for AI summaries)

### Installation

**1. Clone and navigate:**
```bash
cd collab-new
```

**2. Backend Setup:**
```bash
cd server
npm install
npm start
# Server runs on http://localhost:3001
```

**3. Frontend Setup (in a new terminal):**
```bash
cd client
npm install
npm run dev
# Frontend runs on http://localhost:3000
```

**4. Access Application:**
Open http://localhost:3000 in your browser

### Environment Setup (Optional)

Create `server/.env` for full features:
```env
# MongoDB (for data persistence)
MONGODB_URI=mongodb://localhost:27017/collabhub

# AI Summaries (get key from https://openrouter.ai)
OPENROUTER_API_KEY=your_api_key_here

# Optional: AI Model Configuration
DEEPSEEK_MODEL=deepseek/deepseek-chat
MAX_TOKENS=2048
TEMPERATURE=0.7
```

**Note**: The app works without environment variables for basic testing!

## 📱 Usage

### 1. Create or Join a Room
- Click "Create Room" → Enter username → Get room code
- Click "Join Room" → Enter username + 6-digit code

### 2. Collaborate
- **Chat Tab**: Send real-time messages
- **Tasks Tab**: Manage team tasks
- **AI Summary Tab**: Generate progress summaries

### 3. Invite Team Members
Share your room code with teammates for instant collaboration!

## 🧪 Testing

See `TEST_CHECKLIST.md` for comprehensive testing guide.

**Quick Test:**
1. Open http://localhost:3000
2. Create a room
3. Open another browser tab
4. Join the same room with different username
5. Send messages - see real-time sync!

## 📁 Project Structure

```
collab-new/
├── client/                      # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatBox.jsx         # Main interface with tabs
│   │   │   ├── TaskList.jsx        # Task management UI
│   │   │   └── SummaryPanel.jsx    # AI summary UI
│   │   ├── pages/
│   │   │   └── Room.jsx            # Room join/creation
│   │   ├── api.js                  # Socket.io + REST API
│   │   └── App.jsx
│   └── package.json
├── server/                      # Express Backend
│   ├── ai-summary/              # AI Integration
│   │   ├── deepseekService.js      # OpenRouter API
│   │   ├── contextManager.js       # Context injection
│   │   ├── summaryService.js       # Summary generation
│   │   ├── summaryRoutes.js        # AI endpoints
│   │   └── [documentation]
│   ├── routes/
│   │   └── taskRoutes.js           # Task API endpoints
│   ├── models/
│   │   ├── Room.js                 # Main data model
│   │   └── Message.js              # Message model
│   ├── server.js                  # Main server
│   └── package.json
├── QUICK_START.md              # Setup guide
├── TEST_CHECKLIST.md           # Testing guide
├── PROJECT_SUMMARY.md          # Complete overview
└── START_HERE.md               # Quick reference
```

## 🔌 API Endpoints

### Task Management
```
GET    /api/rooms/:roomId/tasks          - Get all tasks
POST   /api/rooms/:roomId/tasks          - Add new task
PATCH  /api/rooms/:roomId/tasks/:index   - Update task
DELETE /api/rooms/:roomId/tasks/:index   - Delete task
```

### AI Summary
```
POST   /api/rooms/:roomId/summary        - Generate summary
GET    /api/rooms/:roomId/summary        - Get all summaries
GET    /api/rooms/:roomId/summary/latest - Get latest summary
```

### Socket.io Events
```
emit('create_room')         - Create new room
emit('validate_room_code')  - Validate room code
emit('join_room')          - Join room
emit('send_message')       - Send message
emit('typing_start')       - Typing indicator
emit('typing_stop')        - Stop typing

on('receive_message')      - Receive messages
on('load_messages')        - Load history
on('typing_users')         - Typing updates
on('room_update')          - Member count
```

## 🎯 Features Breakdown

### 1️⃣ Core Functionality ✅
- ✅ Room creation/joining with 6-digit codes
- ✅ Real-time WebSocket communication
- ✅ MongoDB data persistence
- ✅ Clean, modern UI

### 2️⃣ Chat System ✅
- ✅ Socket.io real-time messaging
- ✅ Typing indicators
- ✅ Message history loading
- ✅ Member count display

### 3️⃣ Task Management ✅
- ✅ Full CRUD operations
- ✅ Task assignment
- ✅ Status tracking
- ✅ REST API integration

### 4️⃣ AI Summaries ✅
- ✅ DeepSeek AI integration
- ✅ Context injection from chat/tasks
- ✅ Daily progress reports
- ✅ Next-step recommendations
- ✅ Summary history

## 📚 Documentation

- **START_HERE.md** - Quick start guide
- **QUICK_START.md** - Detailed setup
- **TEST_CHECKLIST.md** - Testing procedures
- **PROJECT_SUMMARY.md** - Complete overview
- **server/ai-summary/** - AI integration docs

## 🐛 Troubleshooting

### Servers Not Starting
- Check ports 3000 and 3001 are available
- Run `npm install` in both client/ and server/
- Check PowerShell windows for errors

### Chat Not Working
- Verify backend on http://localhost:3001
- Check browser console for Socket.io errors
- Ensure both servers are running

### Tasks Not Saving
- MongoDB required for persistence
- Check server/.env has MONGODB_URI
- Verify MongoDB is running

### AI Summary Not Working
- Requires OPENROUTER_API_KEY
- Get key from https://openrouter.ai
- Restart backend after adding key

## 🚀 Deployment

**Frontend (Vercel):**
```bash
cd client
npm run build
# Deploy dist/ folder to Vercel
```

**Backend (Render/Railway):**
```bash
cd server
# Deploy to Render/Railway
# Set environment variables
```

**Database:**
- Use MongoDB Atlas for cloud database
- Update MONGODB_URI in production .env

## 🎓 Learning Resources

- **React**: https://react.dev
- **Express**: https://expressjs.com
- **Socket.io**: https://socket.io
- **MongoDB**: https://www.mongodb.com
- **OpenRouter**: https://openrouter.ai
- **Tailwind CSS**: https://tailwindcss.com

## 📊 Project Status

✅ **Complete & Production Ready**
- All core features implemented
- AI integration functional
- MongoDB persistence working
- Modern UI/UX complete
- Comprehensive documentation
- Tested and verified

## 🤝 Contributing

This project was built for hackathon collaboration. Feel free to extend with:
- User authentication
- File sharing
- Video/voice chat
- Analytics dashboard
- Mobile app

## 📄 License

MIT License - Hackathon Project

---

**🎉 Built for hackathon team collaboration!**

**Open http://localhost:3000 to start collaborating!** 🚀
