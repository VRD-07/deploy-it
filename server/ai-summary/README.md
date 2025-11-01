# AI Summary Feature - Complete Documentation

This folder contains the fully integrated AI summarization feature for CollabHub. It provides intelligent daily progress summaries for hackathon teams based on their chat messages and task lists, with complete MongoDB integration and context injection.

## 🎯 Features

- **Context-aware summarization**: Analyzes team chat messages and task lists from MongoDB
- **Daily progress summaries**: Generates concise summaries of team accomplishments
- **Next-step suggestions**: Provides actionable recommendations (2-3 items)
- **MongoDB integration**: Stores summaries in the Room model's `aiSummaries` array
- **DeepSeek AI integration**: Uses OpenRouter API to access DeepSeek model
- **Real-time context**: Automatically uses latest room messages and tasks

## 📁 Files

- `deepseekService.js` - Handles API calls to DeepSeek via OpenRouter
- `contextManager.js` - Manages context injection from room messages and tasks
- `summaryService.js` - Core summary generation and storage logic
- `summaryRoutes.js` - Express routes for summary endpoints
- `README.md` - This documentation

## ⚙️ Setup

### 1. Environment Variables

Add to your `.env` file in the server root:

```env
# Required
OPENROUTER_API_KEY=your_openrouter_api_key_here

# Optional (defaults provided)
OPENROUTER_API_URL=https://openrouter.ai/api/v1/chat/completions
DEEPSEEK_MODEL=deepseek/deepseek-chat
MAX_TOKENS=2048
TEMPERATURE=0.7

# MongoDB (shared with main server)
MONGODB_URI=mongodb://localhost:27017/collabhub
```

### 2. Dependencies

Already included in `package.json`:
```bash
npm install axios  # Already added
```

### 3. OpenRouter API Key

Get your API key from: [https://openrouter.ai](https://openrouter.ai)

**Available DeepSeek Models via OpenRouter:**
- `deepseek/deepseek-chat` (default) - General purpose
- `deepseek/deepseek-chat-v2.5` - Latest version
- `deepseek/deepseek-coder` - Code-focused

## 🚀 API Endpoints

All endpoints are prefixed with `/api`:

### POST `/api/rooms/:roomId/summary`
Generate a new summary for a room.

**Example:**
```bash
POST http://localhost:3001/api/rooms/ROOM_ID/summary
```

**Response:**
```json
{
  "success": true,
  "summary": "Team is halfway done with backend setup. They've completed database schema design and started working on API endpoints. The chat shows active collaboration on authentication features.",
  "nextSteps": [
    "Complete authentication integration",
    "Test API endpoints with frontend",
    "Add error handling middleware"
  ],
  "summaryId": "2024-01-15T10:30:00.000Z"
}
```

### GET `/api/rooms/:roomId/summary`
Get all summaries for a room (default limit: 10).

**Query Parameters:**
- `limit` (optional): Maximum number of summaries to return

**Example:**
```bash
GET http://localhost:3001/api/rooms/ROOM_ID/summary?limit=5
```

**Response:**
```json
{
  "success": true,
  "summaries": [
    {
      "summaryId": "2024-01-15T10:30:00.000Z",
      "content": "Summary text...",
      "nextSuggestion": "Next steps...",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

### GET `/api/rooms/:roomId/summary/latest`
Get the latest summary for a room.

**Example:**
```bash
GET http://localhost:3001/api/rooms/ROOM_ID/summary/latest
```

**Response:**
```json
{
  "success": true,
  "summary": {
    "summaryId": "2024-01-15T10:30:00.000Z",
    "content": "Summary text...",
    "nextSuggestion": "Next steps...",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

## 🔄 How It Works

### 1. Context Collection
When a summary is requested, the system automatically collects:
- **Active tasks** from the room's `tasks` array (filters out completed tasks)
- **Recent chat messages** from the room's `messages` array (last 20 messages)
- Both are retrieved directly from MongoDB via the Room model

### 2. Context Injection
A daily reflection prompt is created that includes:

```
--- TEAM TO-DO LIST ---
- Task 1: Build backend API (Assigned to: John)
- Task 2: Integrate Socket.io (Assigned to: Sarah)
...

--- RECENT CHATS / NOTES ---
[2024-01-15] Alice: Just finished the database schema
[2024-01-15] Bob: Working on the authentication now
[2024-01-15] Charlie: Need help with the chat feature
```

### 3. AI Processing
The context is sent to DeepSeek AI via OpenRouter API with:
- System message: Full context with todos and chat history
- User message: Request for daily summary

### 4. Summary Generation
The AI generates a comprehensive summary including:
- ✅ **Accomplishments**: What the team has completed
- ✅ **Pending tasks analysis**: What's still in progress and why
- ✅ **Next-step recommendations**: 2-3 actionable items
- ✅ **Motivational closing**: Encouraging message

### 5. Storage
The summary is stored in the room's `aiSummaries` array:
```javascript
{
  taskId: "2024-01-15T10:30:00.000Z",  // ISO timestamp as ID
  content: "Full summary text...",
  nextsuggestion: "Extracted next steps..."
}
```

## 💻 Usage Examples

### JavaScript/Node.js
```javascript
// Generate summary for a room
const response = await fetch('http://localhost:3001/api/rooms/ROOM_ID/summary', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' }
});
const data = await response.json();
console.log(data.summary);
console.log(data.nextSteps);
```

### cURL
```bash
curl -X POST http://localhost:3001/api/rooms/ROOM_ID/summary
```

### React Component Example
```javascript
const generateSummary = async (roomId) => {
  try {
    const response = await fetch(`/api/rooms/${roomId}/summary`, {
      method: 'POST'
    });
    const data = await response.json();
    if (data.success) {
      setSummary(data.summary);
      setNextSteps(data.nextSteps);
    }
  } catch (error) {
    console.error('Error generating summary:', error);
  }
};
```

## 🏗️ Architecture

### Data Flow
```
Room Document (MongoDB)
├── messages[] → Context Manager → AI API
├── tasks[]    → Context Manager → AI API
└── aiSummaries[] ← Generated Summary
```

### Integration Points
- **Room Model**: Stores messages, tasks, and summaries
- **Socket.io**: Real-time chat that populates `messages` array
- **Task Management**: Populates `tasks` array
- **Express Routes**: RESTful API for summary operations

## 🔍 Context Injection Details

The system uses a **daily reflection prompt template** that:

1. **Analyzes the team's to-do list**:
   - Active tasks (excludes completed/done)
   - Task details (title, description, assignee)
   - Status information

2. **Reviews recent chat history**:
   - Last 20 messages with timestamps
   - Sender information
   - Message content

3. **Generates contextual summary**:
   - Combines insights from both sources
   - Identifies patterns and blockers
   - Suggests actionable next steps

## ✅ MongoDB Integration

- **Connection**: Uses the same MongoDB connection as the main server
- **Model**: Room model with embedded `aiSummaries` array
- **Queries**: Uses Mongoose `findById()` and `save()` methods
- **Error Handling**: Validates MongoDB connection before operations

## 🐛 Troubleshooting

### "AI service not configured"
- **Solution**: Set `OPENROUTER_API_KEY` in `.env` file

### "Database connection not available"
- **Solution**: Ensure MongoDB is running and `MONGODB_URI` is set correctly

### "Room not found"
- **Solution**: Verify the room ID exists in the database

### OpenRouter API Errors
- Verify API key is correct
- Check OpenRouter API rate limits and credits
- Ensure internet connectivity
- Verify model name is correct

## 📊 Integration Notes

- ✅ Fully integrated into `server.js` via `/api` prefix
- ✅ Summaries stored in Room model's `aiSummaries` array
- ✅ No changes needed to existing Room or Message models
- ✅ Compatible with existing Socket.io chat system
- ✅ Works with existing task management features
- ✅ MongoDB connection validated before operations

## 🎓 Original Implementation

This feature was ported from a Python FastAPI implementation to Node.js/Express:
- **Original**: Python FastAPI + MongoDB
- **Current**: Node.js/Express + MongoDB
- **Functionality**: 100% preserved and enhanced
- **Integration**: Seamlessly integrated with CollabHub

## 📝 Summary

The AI Summary feature provides intelligent, context-aware summaries for hackathon teams by:
1. Reading team messages and tasks from MongoDB
2. Injecting context into AI prompts
3. Generating comprehensive summaries with next steps
4. Storing summaries for future reference

**Ready for production use!** ✅
