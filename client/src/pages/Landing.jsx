import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import socket from '../api.js';

const Landing = () => {
  const navigate = useNavigate();
  const [activeModal, setActiveModal] = useState(null);
  const [username, setUsername] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const onConnect = () => {
      setIsConnected(true);
    };

    const onDisconnect = () => {
      setIsConnected(false);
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

  const handleCreateRoom = async (e) => {
    if (e) e.preventDefault();
    if (!username.trim()) {
      setError('Please enter a username');
      return;
    }
    
    if (!isConnected) {
      setError('Not connected to server. Please wait...');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    const timeoutId = setTimeout(() => {
      setIsLoading(false);
      setError('Request timed out. Please check your connection.');
    }, 5000);
    
    socket.emit('create_room', { username }, (response) => {
      clearTimeout(timeoutId);
      setIsLoading(false);
      
      if (response && !response.error && response.roomCode && response.roomId) {
        navigate(`/room?username=${encodeURIComponent(username)}&roomCode=${response.roomCode}&roomId=${response.roomId}`);
      } else {
        setError(response?.error || 'Failed to create room');
      }
    });
  };

  const handleJoinRoom = (e) => {
    if (e) e.preventDefault();
    if (!username.trim() || !roomCode.trim()) {
      setError('Please enter username and room code');
      return;
    }
    
    if (roomCode.length !== 6) {
      setError('Room code must be 6 digits');
      return;
    }

    if (!isConnected) {
      setError('Not connected to server. Please wait...');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    const timeoutId = setTimeout(() => {
      setIsLoading(false);
      setError('Request timed out. Please check your connection.');
    }, 5000);
    
    socket.emit('validate_room_code', { roomCode: roomCode.trim() }, (response) => {
      clearTimeout(timeoutId);
      setIsLoading(false);
      
      if (response && response.success && response.roomId) {
        navigate(`/room?username=${encodeURIComponent(username)}&roomCode=${response.roomCode || roomCode}&roomId=${response.roomId}`);
      } else {
        setError(response?.message || 'Invalid room code');
      }
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#5865F2] via-[#4752C4] to-[#3C45A5] flex flex-col">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:scale-110 transition-transform cursor-pointer">
            <span className="text-2xl font-bold text-[#5865F2]">C</span>
          </div>
          <span className="text-white text-xl font-bold">CollabHub</span>
        </div>
        <div className="flex space-x-4">
          <button 
            onClick={() => setActiveModal('join')}
            className="px-6 py-2 text-white hover:text-gray-200 transition-colors font-medium hover:scale-105 transform"
          >
            Join Room
          </button>
          <button 
            onClick={() => setActiveModal('create')}
            className="px-6 py-2 bg-white text-[#5865F2] rounded-md hover:bg-gray-100 transition-all font-medium hover:scale-105 transform shadow-lg"
          >
            Create Room
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="flex-1 container mx-auto px-6 py-20 flex flex-col md:flex-row items-center">
        <div className="flex-1 text-center md:text-left space-y-8 animate-slideRight">
          <h1 className="text-6xl md:text-7xl font-bold text-white leading-tight">
            Build Together.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300">
              Innovate Faster.
            </span>
          </h1>
          <p className="text-xl text-gray-200 max-w-2xl">
            The all-in-one collaboration platform for hackathon teams. Chat, organize tasks, and get AI-powered insights—all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => setActiveModal('create')}
              className="px-8 py-4 bg-white text-[#5865F2] rounded-lg font-semibold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg hover-glow"
            >
              Start Collaborating →
            </button>
            <button
              onClick={() => setActiveModal('join')}
              className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-[#5865F2] transition-all transform hover:scale-105"
            >
              Join Existing Room
            </button>
          </div>
        </div>

        {/* Features Preview */}
        <div className="flex-1 mt-12 md:mt-0 animate-slideLeft">
          <div className="relative">
            {/* Mock UI Preview */}
            <div className="bg-[#2C2F33] rounded-2xl p-6 shadow-2xl transform hover:scale-105 transition-transform duration-300">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-[#5865F2] rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">T</span>
                  </div>
                  <div>
                    <div className="h-3 bg-white rounded w-32 mb-2"></div>
                    <div className="h-2 bg-gray-500 rounded w-24"></div>
                  </div>
                </div>
                <div className="ml-13 space-y-2">
                  <div className="h-2 bg-gray-600 rounded w-full"></div>
                  <div className="h-2 bg-gray-600 rounded w-3/4"></div>
                </div>
              </div>
            </div>
            
            {/* Floating Feature Badges */}
            <div className="absolute -top-4 -right-4 bg-[#5865F2] text-white px-4 py-2 rounded-lg shadow-lg animate-bounce">
              💬 Real-time Chat
            </div>
            <div className="absolute -bottom-4 -left-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg animate-pulse">
              🤖 AI-Powered
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-6 py-20">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-all transform hover:scale-105 animate-slideUp">
            <div className="text-4xl mb-4">💬</div>
            <h3 className="text-xl font-bold text-white mb-2">Real-Time Chat</h3>
            <p className="text-gray-200">Instant messaging with typing indicators and message history. Never miss a conversation.</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-all transform hover:scale-105 animate-slideUp" style={{animationDelay: '0.1s'}}>
            <div className="text-4xl mb-4">📋</div>
            <h3 className="text-xl font-bold text-white mb-2">Task Management</h3>
            <p className="text-gray-200">Organize your work with intuitive task lists. Assign, track, and complete tasks effortlessly.</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-all transform hover:scale-105 animate-slideUp" style={{animationDelay: '0.2s'}}>
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-xl font-bold text-white mb-2">AI Summaries</h3>
            <p className="text-gray-200">Get intelligent progress summaries and actionable next-step recommendations powered by AI.</p>
          </div>
        </div>
      </div>

      {/* Modals */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-[#2C2F33] rounded-2xl p-8 max-w-md w-full space-y-6 transform animate-slideUp">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">
                {activeModal === 'create' ? 'Create New Room' : 'Join Room'}
              </h2>
              <button
                onClick={() => {
                  setActiveModal(null);
                  setError('');
                  setUsername('');
                  setRoomCode('');
                }}
                className="text-gray-400 hover:text-white transition-colors text-2xl hover:scale-110 transform"
              >
                ×
              </button>
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg animate-slideDown">
                {error}
              </div>
            )}

            {!isConnected && (
              <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-200 px-4 py-3 rounded-lg flex items-center gap-2 animate-pulse">
                <div className="animate-spin">⚙️</div>
                Connecting to server...
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-gray-300 mb-2 font-medium">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter your username"
                  className="w-full px-4 py-3 bg-[#1E2124] border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#5865F2] transition-colors"
                  autoFocus
                />
              </div>

              {activeModal === 'join' && (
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
                    maxLength={6}
                    className="w-full px-4 py-3 bg-[#1E2124] border border-gray-600 rounded-lg text-white placeholder-gray-500 text-center text-2xl font-mono tracking-widest focus:outline-none focus:border-[#5865F2] transition-colors"
                  />
                </div>
              )}
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setActiveModal(null);
                  setError('');
                }}
                className="flex-1 px-4 py-3 bg-[#1E2124] text-gray-300 rounded-lg hover:bg-[#1a1d20] transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={activeModal === 'create' ? handleCreateRoom : handleJoinRoom}
                disabled={isLoading || !isConnected}
                className="flex-1 px-4 py-3 bg-[#5865F2] text-white rounded-lg hover:bg-[#4752C4] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Loading...' : activeModal === 'create' ? 'Create' : 'Join'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Landing;
