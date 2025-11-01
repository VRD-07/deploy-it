/**
 * Manages context injection with daily reflection prompt
 * Integrates room messages and tasks for AI summarization
 */

/**
 * Inject user context using daily reflection prompt template
 * @param {Object} room - Room document with messages and tasks
 * @param {boolean} [includeHistory=true] - Whether to include recent chat history
 * @returns {string} Formatted context string with reflection prompt
 */
function injectContext(room, includeHistory = true) {
  // Format tasks list
  let todoList = 'No active tasks.';
  if (room.tasks && room.tasks.length > 0) {
    const activeTasks = room.tasks.filter(task => 
      task.status !== 'completed' && task.status !== 'done'
    );
    
    if (activeTasks.length > 0) {
      todoList = activeTasks.map(task => {
        const assignee = task.assignto ? ` (Assigned to: ${task.assignto})` : '';
        const priority = task.priority ? ` [Priority: ${task.priority}]` : '';
        return `- ${task.title}${task.description ? ` - ${task.description}` : ''}${assignee}${priority}`;
      }).join('\n');
    }
  }

  // Get recent chat history
  let chatHistory = 'No recent chat history.';
  if (includeHistory && room.messages && room.messages.length > 0) {
    // Get last 20 messages
    const recentMessages = room.messages.slice(-20);
    chatHistory = recentMessages.map(msg => {
      const date = msg.time ? new Date(msg.time).toISOString().split('T')[0] : '';
      return `[${date}] ${msg.sender || 'Unknown'}: ${msg.text}`;
    }).join('\n');
  }

  // Use the daily reflection prompt template
  const contextPrompt = `You are a personal AI assistant helping a hackathon team stay productive, reflective, and organized throughout their project workday. The team relies on you to analyze their to-do list and recent chat or note history to understand progress, obstacles, and next actions. You have access to their current task list along with past messages that capture what they discussed, completed, or struggled with. Your job is to combine both sources of context to generate a clear daily reflection.

--- TEAM TO-DO LIST ---

${todoList}

--- RECENT CHATS / NOTES ---

${chatHistory}

Based on this context:

1. Summarize what the team has accomplished so far in a short, clear paragraph.

2. Identify tasks that are still pending or in-progress, and briefly explain why they might still be incomplete if the chats reveal hints.

3. Suggest the next 2–3 practical, actionable steps the team should take to stay on track or improve efficiency.

4. End with one short motivational or reflective line encouraging the team to continue their work.

Maintain a friendly, supportive, and conversational tone — as if you're a reliable productivity partner, not a generic assistant. Keep the summary under 150 words and the next-step list concise and formatted clearly. Ensure your reasoning reflects both the structure of the task list and insights inferred from the chat logs.`;

  return contextPrompt;
}

/**
 * Build conversation messages array for DeepSeek API with context injection
 * @param {Object} room - Room document with messages and tasks
 * @returns {Array<Object>} List of message dictionaries with context injection
 */
function buildConversationMessages(room) {
  const messages = [];
  
  // Build the full context with daily reflection prompt
  // This includes todos, chat history, and the reflection template
  const context = injectContext(room, true);
  
  // Use the context as system message (includes the full reflection prompt)
  messages.push({
    role: 'system',
    content: context
  });
  
  // Add a query asking for summary
  messages.push({
    role: 'user',
    content: 'Please provide a daily summary based on the context above, including accomplishments, pending tasks, and next steps.'
  });
  
  return messages;
}

/**
 * Format tasks for context injection (simple format)
 * @param {Array} tasks - Array of task objects
 * @returns {string} Formatted task list string
 */
function formatTasksForContext(tasks) {
  if (!tasks || tasks.length === 0) {
    return 'No active tasks.';
  }
  
  return tasks.map((task, index) => {
    const status = task.status || 'pending';
    const assignee = task.assignto ? ` [Assigned: ${task.assignto}]` : '';
    return `${index + 1}. ${task.title} (${status})${assignee}`;
  }).join('\n');
}

module.exports = {
  injectContext,
  buildConversationMessages,
  formatTasksForContext
};

