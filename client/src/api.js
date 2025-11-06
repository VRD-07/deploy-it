import { io } from 'socket.io-client';
import axios from 'axios';

// Use Vite environment variables when available (VITE_API_BASE_URL, VITE_SOCKET_URL)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

// Initialize socket connection
const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001', {
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5
});

// Debug logging
socket.on('connect', () => {
  console.log('✅ Socket connected:', socket.id);
});

socket.on('disconnect', () => {
  console.log('❌ Socket disconnected');
});

socket.on('connect_error', (error) => {
  console.error('❌ Connection error:', error);
});

// REST API functions
export const api = {
  // Task APIs
  getTasks: async (roomId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/rooms/${roomId}/tasks`);
      return response.data;
    } catch (error) {
      console.error('Error fetching tasks:', error);
      throw error;
    }
  },

  addTask: async (roomId, taskData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/rooms/${roomId}/tasks`, taskData);
      return response.data;
    } catch (error) {
      console.error('Error adding task:', error);
      throw error;
    }
  },

  updateTask: async (roomId, taskIndex, updates) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/rooms/${roomId}/tasks/${taskIndex}`, updates);
      return response.data;
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  },

  deleteTask: async (roomId, taskIndex) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/rooms/${roomId}/tasks/${taskIndex}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  },

  // AI Summary APIs
  generateSummary: async (roomId) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/rooms/${roomId}/summary`);
      return response.data;
    } catch (error) {
      console.error('Error generating summary:', error);
      throw error;
    }
  },

  getLatestSummary: async (roomId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/rooms/${roomId}/summary/latest`);
      return response.data;
    } catch (error) {
      console.error('Error fetching summary:', error);
      throw error;
    }
  },

  getAllSummaries: async (roomId, limit = 10) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/rooms/${roomId}/summary?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching summaries:', error);
      throw error;
    }
  }
};

export default socket;

