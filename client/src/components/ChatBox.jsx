import { useState, useEffect, useRef } from 'react';
import socket from '../api.js';
import TaskList from './TaskList.jsx';
import SummaryPanel from './SummaryPanel.jsx';

const ChatBox = ({ roomId, username, roomCode }) => {
  const [activeTab, setActiveTab] = useState('chat'); // 'chat', 'tasks', 'summary'
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [memberCount, setMemberCount] = useState(0);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const hasJoinedRef = useRef(false);

  // Scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeTab === 'chat') {
      scrollToBottom();
    }
  }, [messages, activeTab]);

  // Join room on mount (only once)
  useEffect(() => {
    if (roomId && username && !hasJoinedRef.current) {
      hasJoinedRef.current = true;
      socket.emit('join_room', { roomId, username });
    }
    
    // Reset when roomId or username changes
    return () => {
      hasJoinedRef.current = false;
    };
  }, [roomId, username]);

  // Set up socket listeners
  useEffect(() => {
    // Listen for messages
    const handleReceiveMessage = (messageData) => {
      setMessages((prev) => [...prev, messageData]);
    };

    // Listen for typing indicators
    const handleTypingUsers = ({ users, isTyping: typingStatus }) => {
      setTypingUsers(users);
      setIsTyping(typingStatus);
    };

    // Listen for user joined notifications
    const handleUserJoined = (data) => {
      setMessages((prev) => {
        // Prevent duplicate system messages
        const lastMessage = prev[prev.length - 1];
        if (lastMessage?.isSystemMessage && lastMessage?.username === data.username && lastMessage?.message === data.message) {
          return prev; // Skip duplicate
        }
        return [...prev, {
          ...data,
          isSystemMessage: true
        }];
      });
    };

    // Listen for room updates (member count)
    const handleRoomUpdate = ({ memberCount: count }) => {
      setMemberCount(count);
    };

    // Listen for loading previous messages (from MongoDB)
    const handleLoadMessages = (previousMessages) => {
      setMessages(previousMessages);
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('typing_users', handleTypingUsers);
    socket.on('user_joined', handleUserJoined);
    socket.on('room_update', handleRoomUpdate);
    socket.on('load_messages', handleLoadMessages);

    // Cleanup on unmount
    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('typing_users', handleTypingUsers);
      socket.off('user_joined', handleUserJoined);
      socket.off('room_update', handleRoomUpdate);
      socket.off('load_messages', handleLoadMessages);
    };
  }, [roomId, username]);

  // Handle sending messages
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (messageInput.trim() && roomId && username) {
      socket.emit('send_message', {
        roomId,
        username,
        message: messageInput.trim()
      });
      setMessageInput('');
      handleTypingStop();
    }
  };

  // Handle typing start
  const handleTypingStart = () => {
    if (!isTyping && roomId && username) {
      socket.emit('typing_start', { roomId, username });
      setIsTyping(true);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing indicator after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      handleTypingStop();
    }, 2000);
  };

  // Handle typing stop
  const handleTypingStop = () => {
    if (isTyping && roomId && username) {
      socket.emit('typing_stop', { roomId, username });
      setIsTyping(false);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="flex flex-col h-screen max-h-[700px] w-full max-w-4xl mx-auto bg-white rounded-lg shadow-lg border border-gray-200">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 rounded-t-lg">
        <h2 className="text-xl font-bold">
          {roomCode ? `Room Code: ${roomCode}` : `Room: ${roomId}`}
        </h2>
        <p className="text-sm text-blue-100">
          {memberCount} {memberCount === 1 ? 'member' : 'members'} • You: {username}
        </p>
      </div>

      {/* Taskbar/Navigation Tabs */}
      <div className="bg-gray-100 border-b border-gray-200 flex">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'chat'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
          }`}
        >
          💬 Chat
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'tasks'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
          }`}
        >
          📋 Tasks
        </button>
        <button
          onClick={() => setActiveTab('summary')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'summary'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
          }`}
        >
          🤖 AI Summary
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="flex flex-col h-full">
            {/* Messages container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 mt-8">
                  No messages yet. Start the conversation!
                </div>
              ) : (
                messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex flex-col ${
                      msg.username === username ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[75%] rounded-lg px-4 py-2 ${
                        msg.isSystemMessage
                          ? 'bg-yellow-100 text-yellow-800 text-sm italic mx-auto'
                          : msg.username === username
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-800'
                      }`}
                    >
                      {!msg.isSystemMessage && (
                        <div className={`text-xs font-semibold mb-1 ${
                          msg.username === username ? 'text-blue-100' : 'text-gray-600'
                        }`}>
                          {msg.username}
                        </div>
                      )}
                      <div>{msg.message}</div>
                      <div className={`text-xs mt-1 ${
                        msg.isSystemMessage
                          ? 'text-yellow-700'
                          : msg.username === username
                          ? 'text-blue-100'
                          : 'text-gray-500'
                      }`}>
                        {formatTime(msg.timestamp)}
                      </div>
                    </div>
                  </div>
                ))
              )}

              {/* Typing indicator */}
              {isTyping && typingUsers.length > 0 && (
                <div className="text-sm text-gray-500 italic">
                  {typingUsers.length === 1
                    ? `${typingUsers[0]} is typing...`
                    : `${typingUsers.join(', ')} are typing...`}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-200">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => {
                    setMessageInput(e.target.value);
                    handleTypingStart();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={!messageInput.trim()}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Send
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <TaskList roomId={roomId} />
        )}

        {/* Summary Tab */}
        {activeTab === 'summary' && (
          <SummaryPanel roomId={roomId} />
        )}
      </div>
    </div>
  );
};

export default ChatBox;
