const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add an assignment title'],
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  cohort: {
    type: String,
    default: 'CS 401 - Advanced Algorithms'
  },
  problem_ids: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem',
      required: true
    }
  ],
  deadline: {
    type: Date,
    required: [true, 'Please provide an assignment deadline']
  },
  instructor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Assignment', assignmentSchema);
