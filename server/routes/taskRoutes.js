/**
 * Express routes for task management endpoints
 */

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Room = require('../models/Room');

/**
 * GET /rooms/:roomId/tasks
 * Get all tasks for a room
 */
router.get('/rooms/:roomId/tasks', async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ 
        error: 'Database connection not available. Please ensure MongoDB is running.' 
      });
    }

    const { roomId } = req.params;
    const room = await Room.findById(roomId);
    
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    res.json({
      success: true,
      tasks: room.tasks || []
    });
  } catch (error) {
    console.error('Error in GET /rooms/:roomId/tasks:', error);
    res.status(500).json({ 
      error: 'Failed to retrieve tasks', 
      message: error.message 
    });
  }
});

/**
 * POST /rooms/:roomId/tasks
 * Add a new task to a room
 */
router.post('/rooms/:roomId/tasks', async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ 
        error: 'Database connection not available. Please ensure MongoDB is running.' 
      });
    }

    const { roomId } = req.params;
    const { title, description, assignto, status } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Task title is required' });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Add new task
    const newTask = {
      title: title.trim(),
      description: description || '',
      status: status || 'pending',
      assignto: assignto || ''
    };

    room.tasks.push(newTask);
    await room.save();

    res.json({
      success: true,
      task: newTask,
      message: 'Task added successfully'
    });
  } catch (error) {
    console.error('Error in POST /rooms/:roomId/tasks:', error);
    res.status(500).json({ 
      error: 'Failed to add task', 
      message: error.message 
    });
  }
});

/**
 * PATCH /rooms/:roomId/tasks/:taskIndex
 * Update a task in a room
 */
router.patch('/rooms/:roomId/tasks/:taskIndex', async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ 
        error: 'Database connection not available. Please ensure MongoDB is running.' 
      });
    }

    const { roomId, taskIndex } = req.params;
    const updates = req.body;

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const index = parseInt(taskIndex);
    if (isNaN(index) || index < 0 || index >= room.tasks.length) {
      return res.status(400).json({ error: 'Invalid task index' });
    }

    // Update task
    if (updates.title !== undefined) room.tasks[index].title = updates.title.trim();
    if (updates.description !== undefined) room.tasks[index].description = updates.description;
    if (updates.status !== undefined) room.tasks[index].status = updates.status;
    if (updates.assignto !== undefined) room.tasks[index].assignto = updates.assignto;

    await room.save();

    res.json({
      success: true,
      task: room.tasks[index],
      message: 'Task updated successfully'
    });
  } catch (error) {
    console.error('Error in PATCH /rooms/:roomId/tasks/:taskIndex:', error);
    res.status(500).json({ 
      error: 'Failed to update task', 
      message: error.message 
    });
  }
});

/**
 * DELETE /rooms/:roomId/tasks/:taskIndex
 * Delete a task from a room
 */
router.delete('/rooms/:roomId/tasks/:taskIndex', async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ 
        error: 'Database connection not available. Please ensure MongoDB is running.' 
      });
    }

    const { roomId, taskIndex } = req.params;

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const index = parseInt(taskIndex);
    if (isNaN(index) || index < 0 || index >= room.tasks.length) {
      return res.status(400).json({ error: 'Invalid task index' });
    }

    // Remove task
    const deletedTask = room.tasks.splice(index, 1)[0];
    await room.save();

    res.json({
      success: true,
      message: 'Task deleted successfully',
      task: deletedTask
    });
  } catch (error) {
    console.error('Error in DELETE /rooms/:roomId/tasks/:taskIndex:', error);
    res.status(500).json({ 
      error: 'Failed to delete task', 
      message: error.message 
    });
  }
});

module.exports = router;

