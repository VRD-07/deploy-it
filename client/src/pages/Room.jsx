import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import ChatBox from '../components/ChatBox.jsx';
import socket from '../api.js';

const Room = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const usernameFromUrl = searchParams.get('username');
  const roomCodeFromUrl = searchParams.get('roomCode');
  const roomIdFromUrl = searchParams.get('roomId');
  
  const [roomId, setRoomId] = useState(roomIdFromUrl || '');
  const [username, setUsername] = useState(usernameFromUrl || '');
  const [roomCode, setRoomCode] = useState(roomCodeFromUrl || '');
  const [hasJoined, setHasJoined] = useState(false);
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

    if (socket.connected) {
      setIsConnected(true);
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  // Auto-join if we have URL params
  useEffect(() => {
    if (usernameFromUrl && roomCodeFromUrl && roomIdFromUrl && isConnected && !hasJoined) {
      // If we have roomId, directly join without validation
      setRoomId(roomIdFromUrl);
      setRoomCode(roomCodeFromUrl);
      setHasJoined(true);
    } else if (usernameFromUrl && roomCodeFromUrl && !roomIdFromUrl && isConnected && !hasJoined) {
      // If no roomId, validate first
      handleJoinRoomFromUrl();
    }
  }, [isConnected, usernameFromUrl, roomCodeFromUrl, roomIdFromUrl]);

  const handleJoinRoomFromUrl = () => {
    if (!roomCodeFromUrl || roomCodeFromUrl.length !== 6) {
      setError('Invalid room code in URL');
      return;
    }

    setIsLoading(true);
    
    const timeoutId = setTimeout(() => {
      setIsLoading(false);
      setError('Request timed out');
    }, 5000);
    
    socket.emit('validate_room_code', { roomCode: roomCodeFromUrl.trim() }, (response) => {
      clearTimeout(timeoutId);
      setIsLoading(false);
      
      if (response && response.success && response.roomId) {
        setRoomId(response.roomId);
        setRoomCode(response.roomCode || roomCodeFromUrl);
        setHasJoined(true);
      } else {
        setError(response?.message || 'Failed to join room');
      }
    });
  };

  const handleJoinRoom = (e) => {
    if (e) e.preventDefault();
    setError('');

    if (!username.trim() || !roomCode.trim()) {
      setError('Please enter both username and room code');
      return;
    }

    if (roomCode.trim().length !== 6) {
      setError('Room code must be 6 digits');
      return;
    }

    setIsLoading(true);
    
    const timeoutId = setTimeout(() => {
      setIsLoading(false);
      setError('Request timed out');
    }, 5000);
    
    socket.emit('validate_room_code', { roomCode: roomCode.trim() }, (response) => {
      clearTimeout(timeoutId);
      setIsLoading(false);
      
      if (response && response.success && response.roomId) {
        setRoomId(response.roomId);
        setRoomCode(response.roomCode || roomCode);
        setHasJoined(true);
      } else {
        setError(response?.message || 'Invalid room code');
      }
    });
  };

  // If joined, show chat interface
  if (hasJoined) {
    return (
      <ChatBox roomId={roomId} username={username} roomCode={roomCode} />
    );
  }

  // Join form
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#5865F2] via-[#4752C4] to-[#3C45A5] flex items-center justify-center p-4">
      <div className="bg-[#2C2F33] rounded-2xl shadow-2xl p-8 max-w-md w-full animate-slideUp">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-white">Join Room</h1>
          <button
            onClick={() => navigate('/')}
            className="text-gray-400 hover:text-white transition-colors text-2xl"
          >
            ×
          </button>
        </div>

        {!isConnected && (
          <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-200 px-4 py-2 rounded-lg text-sm mb-4 flex items-center gap-2">
            <div className="animate-spin">⚙️</div>
            Connecting to server...
          </div>
        )}

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-2 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleJoinRoom} className="space-y-4">
          <div>
            <label className="block text-gray-300 mb-2 font-medium">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
              className="w-full px-4 py-3 bg-[#1E2124] border border-gray-600 rounded-lg text-white focus:outline-none focus:border-[#5865F2] transition-colors"
            />
          </div>
          
          <div>
            <label className="block text-gray-300 mb-2 font-medium">Room Code (6 digits)</label>
            <input
              type="text"
              value={roomCode}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                setRoomCode(value);
                setError('');
              }}
              placeholder="000000"
              required
              maxLength={6}
              className="w-full px-4 py-3 bg-[#1E2124] border border-gray-600 rounded-lg text-white text-center text-2xl font-mono tracking-widest focus:outline-none focus:border-[#5865F2] transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !isConnected}
            className="w-full px-4 py-3 bg-[#5865F2] text-white rounded-lg hover:bg-[#4752C4] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Joining...' : 'Join Room'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Room;
