const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomCode: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  members: [{
    name: {
      type: String,
      required: true
    },
    uid: {
      type: String,
      required: true
    }
  }],
  tasks: [{
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      default: 'pending'
    },
    assignto: {
      type: String,
      default: ''
    }
  }],
  messages: [{
    sender: {
      type: String,
      required: true
    },
    text: {
      type: String,
      required: true
    },
    time: {
      type: Date,
      default: Date.now
    }
  }],
  aiSummaries: [{
    taskId: {
      type: String,
      required: true
    },
    content: {
      type: String,
      required: true
    },
    nextsuggestion: {
      type: String,
      default: ''
    }
  }]
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

module.exports = mongoose.model('Room', roomSchema);
