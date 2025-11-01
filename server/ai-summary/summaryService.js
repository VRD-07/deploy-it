/**
 * Chat summarization logic for rooms
 */

const { summarizeText, callDeepSeek } = require('./deepseekService');
const { buildConversationMessages, injectContext } = require('./contextManager');
const Room = require('../models/Room');

/**
 * Generate summary for a room based on messages and tasks
 * @param {string} roomId - Room ID
 * @returns {Promise<Object>} Summary object with summary text and next steps
 */
async function generateRoomSummary(roomId) {
  try {
    // Find room in database
    const room = await Room.findById(roomId);
    if (!room) {
      throw new Error(`Room ${roomId} not found`);
    }

    // Build context and messages for AI
    const messages = buildConversationMessages(room);
    
    // Call AI with context injection
    const summaryText = await callDeepSeek(
      'Please provide a daily summary based on the context above, including accomplishments, pending tasks, and next steps.',
      null,
      messages
    );

    // Parse the summary to extract next steps if possible
    // The AI should format it with clear sections, but we'll extract if possible
    const nextSteps = extractNextSteps(summaryText);
    
    // Store summary in room's aiSummaries array
    const summaryId = new Date().toISOString();
    const summaryEntry = {
      taskId: summaryId,
      content: summaryText,
      nextsuggestion: nextSteps.join('\n') || summaryText.split('\n').slice(-3).join('\n')
    };

    room.aiSummaries.push(summaryEntry);
    await room.save();

    return {
      summary: summaryText,
      nextSteps: nextSteps,
      summaryId: summaryId
    };
  } catch (error) {
    console.error('Error generating summary:', error);
    throw error;
  }
}

/**
 * Extract next steps from summary text
 * @param {string} summaryText - Full summary text
 * @returns {Array<string>} Array of next step suggestions
 */
function extractNextSteps(summaryText) {
  const nextSteps = [];
  
  // Try to find numbered list items or bullet points
  const lines = summaryText.split('\n');
  let inNextStepsSection = false;
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // Look for "next steps" or "suggestions" section
    if (trimmed.toLowerCase().includes('next step') || 
        trimmed.toLowerCase().includes('suggestion') ||
        trimmed.toLowerCase().includes('actionable')) {
      inNextStepsSection = true;
      continue;
    }
    
    // Extract numbered or bulleted items
    if (inNextStepsSection || trimmed.match(/^[\d\-•].+/)) {
      const cleaned = trimmed.replace(/^[\d\-•\.\s]+/, '').trim();
      if (cleaned.length > 10) { // Only add substantial suggestions
        nextSteps.push(cleaned);
      }
    }
    
    // Stop after getting 3-5 suggestions
    if (nextSteps.length >= 5) {
      break;
    }
  }
  
  // If no structured steps found, return last few sentences as suggestions
  if (nextSteps.length === 0) {
    const sentences = summaryText.split(/[.!?]+/).filter(s => s.trim().length > 20);
    return sentences.slice(-3).map(s => s.trim());
  }
  
  return nextSteps.slice(0, 3); // Return max 3 next steps
}

/**
 * Get stored summaries for a room
 * @param {string} roomId - Room ID
 * @param {number} [limit=10] - Maximum number of summaries to return
 * @returns {Promise<Array>} Array of summary objects
 */
async function getRoomSummaries(roomId, limit = 10) {
  try {
    const room = await Room.findById(roomId);
    if (!room) {
      throw new Error(`Room ${roomId} not found`);
    }

    // Return most recent summaries
    // Note: subdocuments in arrays don't have timestamps, so we use taskId (which is ISO timestamp string) or room's updatedAt
    return room.aiSummaries
      .slice(-limit)
      .map(summary => ({
        summaryId: summary.taskId,
        content: summary.content,
        nextSuggestion: summary.nextsuggestion,
        createdAt: summary.taskId // taskId is already an ISO timestamp string
      }));
  } catch (error) {
    console.error('Error getting summaries:', error);
    throw error;
  }
}

/**
 * Get the latest summary for a room
 * @param {string} roomId - Room ID
 * @returns {Promise<Object|null>} Latest summary object or null
 */
async function getLatestSummary(roomId) {
  try {
    const summaries = await getRoomSummaries(roomId, 1);
    return summaries.length > 0 ? summaries[0] : null;
  } catch (error) {
    console.error('Error getting latest summary:', error);
    throw error;
  }
}

module.exports = {
  generateRoomSummary,
  getRoomSummaries,
  getLatestSummary,
  extractNextSteps
};

