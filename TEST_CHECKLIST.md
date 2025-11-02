# CollabHub - Test Checklist

## ✅ Application Status

The application has been started and should be running in two separate windows:

- **Backend Server**: http://localhost:3001
- **Frontend Server**: http://localhost:3000

## 🧪 Testing Steps

### 1. Frontend Access
- [ ] Open browser to http://localhost:3000
- [ ] Verify the CollabHub welcome screen appears
- [ ] Check that "Create Room" and "Join Room" buttons are visible

### 2. Room Creation
- [ ] Click "Create Room"
- [ ] Enter a username
- [ ] Click "Create Room" button
- [ ] Verify room code is displayed (6 digits)
- [ ] Click "Start Chatting"

### 3. Chat Functionality
- [ ] Verify chat interface loads
- [ ] Send a test message
- [ ] Check message appears in chat
- [ ] Open another browser tab/window
- [ ] Join the same room with different username
- [ ] Verify messages appear in real-time in both tabs
- [ ] Test typing indicator (start typing, see "X is typing..." in other tab)

### 4. Task Management
- [ ] Click on "📋 Tasks" tab in the taskbar
- [ ] Click "+ Add Task" button
- [ ] Fill in task form:
  - Title: "Test Task"
  - Description: "This is a test task"
  - Assign to: "Your Name"
  - Status: "Pending"
- [ ] Click "Add Task"
- [ ] Verify task appears in the list
- [ ] Click checkbox to mark task as completed
- [ ] Verify task shows as completed
- [ ] Click "Delete" button on a task
- [ ] Verify task is removed

### 5. AI Summary
- [ ] Click on "🤖 AI Summary" tab in the taskbar
- [ ] Verify summary panel loads
- [ ] Click "🤖 Summarize Day" button
- [ ] Note: This requires OPENROUTER_API_KEY in .env file
- [ ] If API key is set, verify summary is generated
- [ ] Check that summary shows:
  - Team accomplishments
  - Pending tasks
  - Next steps

### 6. Tab Navigation
- [ ] Switch between Chat, Tasks, and AI Summary tabs
- [ ] Verify content changes correctly
- [ ] Verify tab highlighting works
- [ ] Test multiple tab switches

### 7. Multiple Users Test
- [ ] Open 3 different browser windows/tabs
- [ ] Each window: Join same room with different usernames
- [ ] In one window: Add a task
- [ ] Verify task appears for all users (may need refresh)
- [ ] In one window: Send message in chat
- [ ] Verify message appears in all windows
- [ ] In one window: Generate AI summary
- [ ] Verify summary is generated

### 8. Backend API Test (Optional - using browser console or Postman)

**Test Task API:**
```javascript
// Get tasks
fetch('http://localhost:3001/api/rooms/ROOM_ID/tasks')
  .then(r => r.json())
  .then(console.log)

// Add task
fetch('http://localhost:3001/api/rooms/ROOM_ID/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'Test Task',
    description: 'Test',
    status: 'pending'
  })
})
  .then(r => r.json())
  .then(console.log)
```

**Test Summary API:**
```javascript
// Generate summary
fetch('http://localhost:3001/api/rooms/ROOM_ID/summary', {
  method: 'POST'
})
  .then(r => r.json())
  .then(console.log)
```

## 🐛 Common Issues

### Backend not starting
- Check if MongoDB is running (if using local MongoDB)
- Verify port 3001 is not in use
- Check server/.env file exists and has correct settings

### Frontend not starting
- Verify port 3000 is not in use
- Check that `npm install` completed successfully
- Try clearing node_modules and reinstalling

### Tasks not saving
- Verify MongoDB connection
- Check browser console for errors
- Verify backend server is running

### AI Summary not working
- Verify OPENROUTER_API_KEY is set in server/.env
- Check backend console for API errors
- Verify room has messages and tasks for context

### Real-time features not working
- Verify Socket.io connection (check browser console)
- Verify both servers are running
- Check CORS settings in backend

## 📝 Expected Behavior

✅ **Working Features:**
- Room creation and joining
- Real-time chat with typing indicators
- Task management (CRUD operations)
- Tab navigation
- AI Summary generation (if API key configured)

⚠️ **Requires Configuration:**
- MongoDB connection (for persistence)
- OpenRouter API key (for AI summaries)

## 🎯 Quick Test

1. Create a room
2. Add 2-3 tasks
3. Send 2-3 chat messages
4. Generate AI summary
5. Verify everything persists after refresh

---

**Status**: Application started and ready for testing! 🚀


