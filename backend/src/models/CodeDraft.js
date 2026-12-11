const mongoose = require('mongoose');

const codeDraftSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  problem_id: {
    type: mongoose.Schema.ObjectId,
    ref: 'Problem',
    required: true
  },
  language: {
    type: String,
    enum: ['python', 'javascript', 'cpp', 'java'],
    default: 'python'
  },
  code: {
    type: String,
    default: ''
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

codeDraftSchema.index({ user_id: 1, problem_id: 1, language: 1 }, { unique: true });

module.exports = mongoose.model('CodeDraft', codeDraftSchema);
