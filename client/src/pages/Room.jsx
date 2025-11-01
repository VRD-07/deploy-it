import { useState, useEffect } from 'react';
import ChatBox from '../components/ChatBox.jsx';
import socket from '../api.js';

const Room = () => {
  const [roomId, setRoomId] = useState('');
  const [username, setUsername] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  const [mode, setMode] = useState('select'); // 'select', 'create', 'join'
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  // Check socket connection
  useEffect(() => {
    const onConnect = () => {
      setIsConnected(true);
      console.log('Socket connected');
    };

    const onDisconnect = () => {
      setIsConnected(false);
      console.log('Socket disconnected');
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    // Check initial connection
    if (socket.connected) {
      setIsConnected(true);
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  // Create room flow
  const handleCreateRoom = (e) => {
    e.preventDefault();
    setError('');
    
    if (!isConnected) {
      setError('Not connected to server. Please wait...');
      return;
    }

    if (!username.trim()) {
      setError('Please enter a username');
      return;
    }

    setIsLoading(true);
    
    console.log('Emitting create_room with username:', username);
    console.log('Socket connected?', socket.connected);
    
    // Set timeout reference
    let timeoutId = setTimeout(() => {
      setIsLoading(false);
      setError('Request timed out. Please check your connection and try again.');
      console.error('Create room request timed out');
    }, 5000);
    
    socket.emit('create_room', { username }, (response) => {
      console.log('Received response from create_room:', response);
      
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      
      setIsLoading(false);
      
      if (response) {
        if (response.error) {
          setError(response.error);
        } else if (response.roomCode && response.roomId) {
          setRoomCode(response.roomCode);
          setRoomId(response.roomId);
          setMode('roomCreated');
        } else {
          setError('Failed to create room. Please try again.');
          console.error('Invalid response:', response);
        }
      } else {
        setError('No response from server. Please try again.');
        console.error('No response received');
      }
    });
    
    // Also listen for any errors
    socket.once('error', (error) => {
      console.error('Socket error:', error);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      setIsLoading(false);
      setError('Connection error. Please refresh the page.');
    });
  };

  // Join room flow
  const handleJoinRoom = (e) => {
    e.preventDefault();
    setError('');

    if (!isConnected) {
      setError('Not connected to server. Please wait...');
      return;
    }

    if (!username.trim() || !roomCode.trim()) {
      setError('Please enter both username and room code');
      return;
    }

    if (roomCode.trim().length !== 6) {
      setError('Room code must be 6 digits');
      return;
    }

    setIsLoading(true);
    
    // Set timeout reference
    const timeoutId = setTimeout(() => {
      setIsLoading(false);
      setError('Request timed out. Please check your connection and try again.');
    }, 5000);
    
    socket.emit('validate_room_code', { roomCode: roomCode.trim() }, (response) => {
      clearTimeout(timeoutId);
      setIsLoading(false);
      
      if (response && response.success && response.roomId) {
        setRoomId(response.roomId);
        // Update roomCode from response to ensure it's correct
        if (response.roomCode) {
          setRoomCode(response.roomCode);
        }
        setHasJoined(true);
      } else {
        setError(response?.message || 'Invalid room code. Please check and try again.');
      }
    });
  };

  // Start chat after room created
  const handleStartChat = () => {
    setHasJoined(true);
  };

  // Copy room code to clipboard
  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
    alert('Room code copied to clipboard!');
  };

  // If joined, show chat
  if (hasJoined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full">
          <ChatBox roomId={roomId} username={username} roomCode={roomCode} />
        </div>
      </div>
    );
  }

  // Room created - show code
  if (mode === 'roomCreated') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Room Created!</h1>
          <p className="text-gray-600 mb-6">Share this code with your friends to join the room</p>
          
          <div className="bg-blue-50 border-2 border-blue-500 rounded-lg p-6 mb-6">
            <p className="text-sm text-gray-600 mb-2">Room Code</p>
            <p className="text-5xl font-bold text-blue-600 tracking-wider mb-4">{roomCode}</p>
            <button
              onClick={handleCopyCode}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              Copy Code
            </button>
          </div>

          <button
            onClick={handleStartChat}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            Start Chatting
          </button>
        </div>
      </div>
    );
  }

  // Mode selection screen
  if (mode === 'select') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">CollabHub</h1>
          <p className="text-gray-600 mb-8">Create or join a chat room</p>
          
          <div className="space-y-4">
            <button
              onClick={() => setMode('create')}
              className="w-full px-6 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-lg"
            >
              Create Room
            </button>
            <button
              onClick={() => setMode('join')}
              className="w-full px-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-lg"
            >
              Join Room
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Create room form
  if (mode === 'create') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Create Room</h1>
          <p className="text-gray-600 mb-6">Enter your username to create a new room</p>
          
          {!isConnected && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-2 rounded-lg text-sm mb-4">
              Connecting to server...
            </div>
          )}
          
          <form onSubmit={handleCreateRoom} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError('');
                }}
                placeholder="Enter your username"
                required
                disabled={isLoading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setMode('select');
                  setError('');
                }}
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isLoading || !isConnected}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Creating...' : 'Create Room'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Join room form
  if (mode === 'join') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Join Room</h1>
          <p className="text-gray-600 mb-6">Enter your username and 6-digit room code</p>
          
          <form onSubmit={handleJoinRoom} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label htmlFor="roomCode" className="block text-sm font-medium text-gray-700 mb-1">
                Room Code (6 digits)
              </label>
              <input
                type="text"
                id="roomCode"
                value={roomCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setRoomCode(value);
                  setError('');
                }}
                placeholder="Enter 6-digit code"
                required
                maxLength={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-2xl font-mono tracking-widest"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
                {error}
              </div>
            )}

            {!isConnected && (
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-2 rounded-lg text-sm">
                Connecting to server...
              </div>
            )}
            
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setMode('select');
                  setError('');
                }}
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isLoading || !isConnected}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Joining...' : 'Join Room'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return null;
};

export default Room;

