const mongoose = require('mongoose');

const trackerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  child: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['feeding', 'sleeping', 'diaper', 'milestone', 'health', 'weight', 'pregnancy'],
    required: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Tracker', trackerSchema);