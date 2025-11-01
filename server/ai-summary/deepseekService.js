/**
 * Handles AI model API calls to DeepSeek via OpenRouter
 */

const axios = require('axios');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_API_URL = process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1/chat/completions';
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek/deepseek-chat';
const MAX_TOKENS = parseInt(process.env.MAX_TOKENS) || 2048;
const TEMPERATURE = parseFloat(process.env.TEMPERATURE) || 0.7;

/**
 * Call DeepSeek model via OpenRouter API for chat completions
 * @param {string} prompt - User's prompt/question
 * @param {string} [context] - Optional context string to prepend
 * @param {Array<Object>} [messages] - Optional list of message objects for conversation
 * @param {string} [model] - Model name (default: uses DEEPSEEK_MODEL from config)
 * @returns {Promise<string>} Generated response text
 */
async function callDeepSeek(prompt, context = null, messages = null, model = null) {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY not found in environment variables');
  }

  // Use provided model or default from config
  const modelName = model || DEEPSEEK_MODEL;

  const headers = {
    'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': process.env.APP_URL || 'http://localhost:3001',
    'X-Title': 'CollabHub AI Summary'
  };

  // Prepare messages
  let messageArray = messages;
  if (!messageArray) {
    messageArray = [];
    if (context) {
      messageArray.push({
        role: 'system',
        content: context
      });
    }
    messageArray.push({
      role: 'user',
      content: prompt
    });
  }

  const payload = {
    model: modelName,
    messages: messageArray,
    max_tokens: MAX_TOKENS,
    temperature: TEMPERATURE
  };

  try {
    const response = await axios.post(OPENROUTER_API_URL, payload, { headers, timeout: 30000 });
    
    if (response.data && response.data.choices && response.data.choices.length > 0) {
      return response.data.choices[0].message.content.trim();
    } else {
      throw new Error('No response from OpenRouter API');
    }
  } catch (error) {
    const errorDetail = error.response?.data || error.message;
    throw new Error(`OpenRouter API error: ${JSON.stringify(errorDetail)}`);
  }
}

/**
 * Summarize text using DeepSeek
 * @param {string} text - Text to summarize
 * @returns {Promise<string>} Summary text
 */
async function summarizeText(text) {
  const prompt = `Please provide a concise summary of the following conversation:\n\n${text}`;
  const context = 'You are a helpful assistant that creates clear, concise summaries.';
  return callDeepSeek(prompt, context);
}

module.exports = {
  callDeepSeek,
  summarizeText
};

