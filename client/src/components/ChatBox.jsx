import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import socket from '../api.js';
import TaskList from './TaskList.jsx';
import SummaryPanel from './SummaryPanel.jsx';

const ChatBox = ({ roomId, username, roomCode }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('chat');
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [memberCount, setMemberCount] = useState(0);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const hasJoinedRef = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeTab === 'chat') {
      scrollToBottom();
    }
  }, [messages, activeTab]);

  // Join room on mount
  useEffect(() => {
    if (roomId && username && !hasJoinedRef.current) {
      hasJoinedRef.current = true;
      socket.emit('join_room', { roomId, username });
    }
    
    return () => {
      hasJoinedRef.current = false;
    };
  }, [roomId, username]);

  // Socket listeners
  useEffect(() => {
    const handleReceiveMessage = (messageData) => {
      setMessages((prev) => [...prev, messageData]);
    };

    const handleTypingUsers = ({ users, isTyping: typingStatus }) => {
      setTypingUsers(users);
      setIsTyping(typingStatus);
    };

    const handleUserJoined = (data) => {
      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1];
        if (lastMessage?.isSystemMessage && lastMessage?.username === data.username && lastMessage?.message === data.message) {
          return prev;
        }
        return [...prev, { ...data, isSystemMessage: true }];
      });
    };

    const handleRoomUpdate = ({ memberCount: count }) => {
      setMemberCount(count);
    };

    const handleLoadMessages = (previousMessages) => {
      setMessages(previousMessages);
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('typing_users', handleTypingUsers);
    socket.on('user_joined', handleUserJoined);
    socket.on('room_update', handleRoomUpdate);
    socket.on('load_messages', handleLoadMessages);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('typing_users', handleTypingUsers);
      socket.off('user_joined', handleUserJoined);
      socket.off('room_update', handleRoomUpdate);
      socket.off('load_messages', handleLoadMessages);
    };
  }, []);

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

  const handleTypingStart = () => {
    if (!isTyping && roomId && username) {
      socket.emit('typing_start', { roomId, username });
      setIsTyping(true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      handleTypingStop();
    }, 2000);
  };

  const handleTypingStop = () => {
    if (isTyping && roomId && username) {
      socket.emit('typing_stop', { roomId, username });
      setIsTyping(false);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-screen w-screen flex bg-[#36393f] overflow-hidden">
      {/* Sidebar - Channel/Server List */}
      <div className="w-60 bg-[#2f3136] flex flex-col animate-slideRight">
        {/* Server Header */}
        <div className="h-12 bg-[#202225] border-b border-black/20 flex items-center px-4 cursor-pointer hover:bg-[#27292d] transition-colors">
          <div className="flex items-center gap-2 flex-1">
            <div className="w-8 h-8 bg-[#5865F2] rounded-full flex items-center justify-center hover:rounded-2xl transition-all">
              <span className="text-white font-bold">C</span>
            </div>
            <span className="font-bold text-white">CollabHub</span>
          </div>
        </div>

        {/* Room Info */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="px-2 py-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Room: {roomCode}
          </div>
          
          {/* Navigation Channels */}
          <div className="space-y-1">
            <button
              onClick={() => setActiveTab('chat')}
              className={`w-full flex items-center gap-3 px-2 py-2 rounded hover:bg-[#40444b] transition-colors group ${
                activeTab === 'chat' ? 'bg-[#393c43] text-white' : 'text-gray-300'
              }`}
            >
              <span className="text-xl">💬</span>
              <span className="font-medium">Chat</span>
              {activeTab === 'chat' && (
                <div className="ml-auto w-1 h-6 bg-white rounded-full"></div>
              )}
            </button>

            <button
              onClick={() => setActiveTab('tasks')}
              className={`w-full flex items-center gap-3 px-2 py-2 rounded hover:bg-[#40444b] transition-colors group ${
                activeTab === 'tasks' ? 'bg-[#393c43] text-white' : 'text-gray-300'
              }`}
            >
              <span className="text-xl">📋</span>
              <span className="font-medium">Tasks</span>
              {activeTab === 'tasks' && (
                <div className="ml-auto w-1 h-6 bg-white rounded-full"></div>
              )}
            </button>

            <button
              onClick={() => setActiveTab('summary')}
              className={`w-full flex items-center gap-3 px-2 py-2 rounded hover:bg-[#40444b] transition-colors group ${
                activeTab === 'summary' ? 'bg-[#393c43] text-white' : 'text-gray-300'
              }`}
            >
              <span className="text-xl">🤖</span>
              <span className="font-medium">AI Summary</span>
              {activeTab === 'summary' && (
                <div className="ml-auto w-1 h-6 bg-white rounded-full"></div>
              )}
            </button>
          </div>
        </div>

        {/* User Panel */}
        <div className="h-14 bg-[#292b2f] border-t border-black/20 px-3 flex items-center justify-between">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-8 h-8 bg-[#5865F2] rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm font-bold">{username[0]?.toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-white truncate">{username}</div>
              <div className="text-xs text-gray-400">Online</div>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-[#40444b] rounded"
            title="Leave Room"
          >
            🚪
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-[#36393f]">
        {/* Top Bar */}
        <div className="h-12 bg-[#36393f] border-b border-black/20 flex items-center px-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-2xl">#</span>
            <span className="font-semibold text-white">
              {activeTab === 'chat' ? 'general' : activeTab === 'tasks' ? 'tasks' : 'ai-summary'}
            </span>
          </div>
          <div className="ml-auto text-xs text-gray-400">
            {memberCount} {memberCount === 1 ? 'member' : 'members'} online
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'chat' && (
            <div className="flex flex-col h-full">
              {/* Messages container */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar">
                {messages.length === 0 ? (
                  <div className="text-center text-gray-400 mt-12 animate-fadeIn">
                    <div className="text-6xl mb-4">💬</div>
                    <p className="text-xl mb-2">No messages yet</p>
                    <p className="text-sm">Be the first to start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg, index) => (
                    <div
                      key={index}
                      className={`group flex items-start gap-4 px-4 py-1 hover:bg-[#40444b] rounded transition-colors animate-slideUp ${
                        msg.isSystemMessage ? 'justify-center' : ''
                      }`}
                    >
                      {!msg.isSystemMessage && msg.username !== username && (
                        <div className="w-10 h-10 bg-[#5865F2] rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold">{msg.username[0]?.toUpperCase()}</span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        {!msg.isSystemMessage && msg.username !== username && (
                          <div className="flex items-baseline gap-2 mb-1">
                            <span className="font-semibold text-white">{msg.username}</span>
                            <span className="text-xs text-gray-400">{formatTime(msg.timestamp)}</span>
                          </div>
                        )}
                        <div
                          className={`${
                            msg.isSystemMessage
                              ? 'text-center text-sm text-gray-400 italic'
                              : msg.username === username
                              ? 'bg-[#5865F2] text-white rounded-lg px-3 py-2 ml-auto max-w-[70%]'
                              : 'text-gray-200'
                          }`}
                        >
                          {msg.message}
                        </div>
                        {!msg.isSystemMessage && msg.username === username && (
                          <span className="text-xs text-gray-400 ml-2">{formatTime(msg.timestamp)}</span>
                        )}
                      </div>
                      {!msg.isSystemMessage && msg.username === username && (
                        <div className="w-10 h-10 bg-[#5865F2] rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold">{msg.username[0]?.toUpperCase()}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}

                {/* Typing indicator */}
                {isTyping && typingUsers.length > 0 && (
                  <div className="text-sm text-gray-400 italic px-8 animate-fadeIn">
                    {typingUsers.length === 1
                      ? `${typingUsers[0]} is typing...`
                      : `${typingUsers.join(', ')} are typing...`}
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input area - Discord style */}
              <div className="p-4 bg-[#40444b]">
                <form onSubmit={handleSendMessage} className="flex items-center gap-4">
                  <div className="flex-1 bg-[#383a40] rounded-lg border border-transparent hover:border-[#40444b] focus-within:border-[#5865F2] transition-colors">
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
                      placeholder={`Message #${activeTab === 'chat' ? 'general' : activeTab}`}
                      className="w-full bg-transparent px-4 py-2 text-white placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!messageInput.trim()}
                    className="px-6 py-2 bg-[#5865F2] text-white rounded-lg hover:bg-[#4752C4] disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
                  >
                    Send
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="h-full">
              <TaskList roomId={roomId} />
            </div>
          )}

          {activeTab === 'summary' && (
            <div className="h-full">
              <SummaryPanel roomId={roomId} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatBox;
