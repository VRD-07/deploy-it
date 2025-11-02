# 🚀 CollabHub - Quick Start Guide

## ✅ Application Status

**The servers have been started!**

- ✅ Backend Server: http://localhost:3001
- ✅ Frontend Server: http://localhost:3000
- ✅ Browser should open automatically to http://localhost:3000

## 📋 Setup Steps

### 1. Environment Variables (Optional but Recommended)

Copy the example environment file:
```bash
cd server
copy .env.example .env
```

Edit `server/.env` and add:
- `MONGODB_URI` - Your MongoDB connection string
- `OPENROUTER_API_KEY` - Your OpenRouter API key (for AI summaries)

**Note**: Without these, the app will still work but:
- Messages and tasks won't persist (no MongoDB)
- AI Summary feature won't work (no API key)

### 2. MongoDB Setup (Optional)

**Option A: Local MongoDB**
```bash
# Install MongoDB locally, then it should connect automatically
```

**Option B: MongoDB Atlas (Cloud)**
```bash
# Sign up at https://www.mongodb.com/cloud/atlas
# Get connection string and add to .env
```

**Option C: No MongoDB**
- App will work without MongoDB for basic testing
- Data won't persist between sessions

### 3. OpenRouter API Key (For AI Summaries)

1. Sign up at https://openrouter.ai
2. Get your API key
3. Add to `server/.env`: `OPENROUTER_API_KEY=your_key_here`

## 🎮 How to Use

### Step 1: Access the App
Open http://localhost:3000 in your browser

### Step 2: Create or Join a Room
- **Create Room**: Click "Create Room", enter username, get room code
- **Join Room**: Click "Join Room", enter username and 6-digit room code

### Step 3: Use the Features

**💬 Chat Tab**
- Real-time messaging
- Typing indicators
- Message history

**📋 Tasks Tab**
- Click "+ Add Task" to create tasks
- Mark tasks as complete
- Assign tasks to team members
- Delete tasks

**🤖 AI Summary Tab**
- Click "🤖 Summarize Day" to generate AI summary
- View team progress and next steps
- See previous summaries

### Step 4: Test with Multiple Users
- Open multiple browser tabs/windows
- Join the same room with different usernames
- Test real-time collaboration

## 🧪 Testing Checklist

See `TEST_CHECKLIST.md` for detailed testing steps.

## 🔧 Troubleshooting

### Servers Not Starting?
1. Check if ports 3000 and 3001 are available
2. Verify dependencies: `npm install` in both `server/` and `client/` folders
3. Check for error messages in the PowerShell windows

### Chat Not Working?
- Verify backend is running on port 3001
- Check browser console for Socket.io connection errors
- Make sure both servers are running

### Tasks Not Saving?
- MongoDB connection required for persistence
- Check `server/.env` file has `MONGODB_URI`
- Verify MongoDB is running

### AI Summary Not Working?
- Requires `OPENROUTER_API_KEY` in `server/.env`
- Check backend console for API errors
- Verify room has messages/tasks for context

## 📊 Server Status

Check the PowerShell windows:
- **Backend window**: Should show "Server running on port 3001"
- **Frontend window**: Should show Vite dev server info

## 🎉 You're Ready!

The application is running and ready to use. Open http://localhost:3000 to start!

For detailed testing, see `TEST_CHECKLIST.md`.


