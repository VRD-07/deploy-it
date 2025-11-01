# AI Summary Architecture Reference

This document provides detailed architecture information about the AI Summary feature.

## System Overview

The AI Summary feature is integrated into the CollabHub Node.js/Express server and provides intelligent summarization of team progress based on MongoDB data.

## Component Architecture

### 1. DeepSeek Service (`deepseekService.js`)
**Purpose**: Handles communication with OpenRouter API to access DeepSeek AI models

**Key Functions**:
- `callDeepSeek(prompt, context, messages, model)` - Main API call function
- `summarizeText(text)` - Specialized summarization function

**Configuration**:
- API URL: `https://openrouter.ai/api/v1/chat/completions`
- Default Model: `deepseek/deepseek-chat`
- Max Tokens: 2048
- Temperature: 0.7

### 2. Context Manager (`contextManager.js`)
**Purpose**: Manages context injection from MongoDB data

**Key Functions**:
- `injectContext(room, includeHistory)` - Builds reflection prompt with todos and chat
- `buildConversationMessages(room)` - Creates message array for AI API
- `formatTasksForContext(tasks)` - Formats task list for display

**Context Sources**:
- Room `tasks` array (active tasks only)
- Room `messages` array (last 20 messages)
- Daily reflection prompt template

### 3. Summary Service (`summaryService.js`)
**Purpose**: Core business logic for summary generation and storage

**Key Functions**:
- `generateRoomSummary(roomId)` - Main function to generate and store summary
- `getRoomSummaries(roomId, limit)` - Retrieve stored summaries
- `getLatestSummary(roomId)` - Get most recent summary
- `extractNextSteps(summaryText)` - Parse next steps from AI response

**Database Operations**:
- Uses `Room.findById()` to fetch room data
- Pushes to `room.aiSummaries` array
- Calls `room.save()` to persist

### 4. Summary Routes (`summaryRoutes.js`)
**Purpose**: Express route handlers for API endpoints

**Routes**:
- `POST /api/rooms/:roomId/summary` - Generate summary
- `GET /api/rooms/:roomId/summary` - Get all summaries
- `GET /api/rooms/:roomId/summary/latest` - Get latest summary

**Features**:
- MongoDB connection validation
- Error handling and status codes
- Input validation

## Data Flow

```
┌─────────────────┐
│  Client Request │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ summaryRoutes.js│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ summaryService  │
│  .js            │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐  ┌──────────────┐
│ Room   │  │ contextMgr   │
│ Model  │  │ .js          │
│ (DB)   │  └──────┬───────┘
└────────┘         │
                   ▼
         ┌─────────────────┐
         │ deepseekService │
         │ .js             │
         └────────┬────────┘
                  │
                  ▼
         ┌─────────────────┐
         │ OpenRouter API  │
         │ (DeepSeek AI)   │
         └────────┬────────┘
                  │
                  ▼
         ┌─────────────────┐
         │  Summary Text   │
         └────────┬────────┘
                  │
                  ▼
         ┌─────────────────┐
         │  Room.aiSummaries│
         │  (MongoDB)      │
         └─────────────────┘
```

## Database Schema

### Room Model Structure
```javascript
{
  roomCode: String,
  members: [{ name: String, uid: String }],
  tasks: [{
    title: String,
    description: String,
    status: String,
    assignto: String
  }],
  messages: [{
    sender: String,
    text: String,
    time: Date
  }],
  aiSummaries: [{
    taskId: String,      // ISO timestamp
    content: String,     // Full summary text
    nextsuggestion: String  // Next steps
  }]
}
```

## Context Injection Process

### Step 1: Data Collection
- Fetch room from MongoDB
- Extract active tasks (filter by status)
- Extract recent messages (last 20)

### Step 2: Context Formatting
- Format tasks with details (title, description, assignee)
- Format messages with timestamps and senders
- Build reflection prompt template

### Step 3: AI Request
- System message: Full context prompt
- User message: Summary request
- Send to DeepSeek via OpenRouter

### Step 4: Response Processing
- Parse AI response
- Extract next steps
- Store in MongoDB

## Error Handling

### MongoDB Connection Errors
- Validates connection state before operations
- Returns 503 status with clear error message

### Room Not Found
- Checks room existence before processing
- Returns 404 status

### API Errors
- Catches OpenRouter API exceptions
- Returns 500 status with error details

## Configuration

### Environment Variables
```env
OPENROUTER_API_KEY=required
OPENROUTER_API_URL=optional (has default)
DEEPSEEK_MODEL=optional (has default)
MAX_TOKENS=optional (has default)
TEMPERATURE=optional (has default)
MONGODB_URI=required (shared with main server)
```

### Defaults
- `OPENROUTER_API_URL`: `https://openrouter.ai/api/v1/chat/completions`
- `DEEPSEEK_MODEL`: `deepseek/deepseek-chat`
- `MAX_TOKENS`: `2048`
- `TEMPERATURE`: `0.7`

## Performance Considerations

- **Message Limit**: Only last 20 messages used (configurable in code)
- **Task Filtering**: Only active tasks included
- **Caching**: No caching currently (future enhancement)
- **API Timeout**: 30 seconds for OpenRouter requests

## Security

- **API Keys**: Stored in environment variables
- **Input Validation**: Room ID validation
- **Error Messages**: No sensitive data exposed
- **CORS**: Handled by main server

## Future Enhancements

- [ ] Caching summaries to reduce API calls
- [ ] Scheduled automatic summaries
- [ ] Summary templates customization
- [ ] Multi-language support
- [ ] Summary export functionality
- [ ] Summary analytics and insights

## Integration Status

✅ **Fully Integrated**
- Express routes registered
- MongoDB connection shared
- Room model compatible
- No breaking changes to existing code
- Production ready

