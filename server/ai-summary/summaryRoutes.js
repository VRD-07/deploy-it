/**
 * Express routes for AI summary endpoints
 */

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { generateRoomSummary, getRoomSummaries, getLatestSummary } = require('./summaryService');
const Room = require('../models/Room');

/**
 * POST /rooms/:roomId/summary
 * Generate a new summary for a room
 */
router.post('/rooms/:roomId/summary', async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ 
        error: 'Database connection not available. Please ensure MongoDB is running.' 
      });
    }

    const { roomId } = req.params;

    // Validate room exists
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Check if OPENROUTER_API_KEY is configured
    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({ 
        error: 'AI service not configured. Please set OPENROUTER_API_KEY environment variable.' 
      });
    }

    // Generate summary
    const result = await generateRoomSummary(roomId);

    res.json({
      success: true,
      summary: result.summary,
      nextSteps: result.nextSteps,
      summaryId: result.summaryId
    });
  } catch (error) {
    console.error('Error in POST /rooms/:roomId/summary:', error);
    res.status(500).json({ 
      error: 'Failed to generate summary', 
      message: error.message 
    });
  }
});

/**
 * GET /rooms/:roomId/summary
 * Get all summaries for a room
 */
router.get('/rooms/:roomId/summary', async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ 
        error: 'Database connection not available. Please ensure MongoDB is running.' 
      });
    }

    const { roomId } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    // Validate room exists
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Get summaries
    const summaries = await getRoomSummaries(roomId, limit);

    res.json({
      success: true,
      summaries: summaries
    });
  } catch (error) {
    console.error('Error in GET /rooms/:roomId/summary:', error);
    res.status(500).json({ 
      error: 'Failed to retrieve summaries', 
      message: error.message 
    });
  }
});

/**
 * GET /rooms/:roomId/summary/latest
 * Get the latest summary for a room
 */
router.get('/rooms/:roomId/summary/latest', async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ 
        error: 'Database connection not available. Please ensure MongoDB is running.' 
      });
    }

    const { roomId } = req.params;

    // Validate room exists
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Get latest summary
    const summary = await getLatestSummary(roomId);

    if (!summary) {
      return res.json({
        success: true,
        summary: null,
        message: 'No summary available for this room yet'
      });
    }

    res.json({
      success: true,
      summary: summary
    });
  } catch (error) {
    console.error('Error in GET /rooms/:roomId/summary/latest:', error);
    res.status(500).json({ 
      error: 'Failed to retrieve latest summary', 
      message: error.message 
    });
  }
});

module.exports = router;

