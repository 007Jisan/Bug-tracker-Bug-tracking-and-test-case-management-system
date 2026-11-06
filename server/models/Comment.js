const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  bug: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bug', // Populated if commenting on a bug
  },
  testCase: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TestCase', // Populated if commenting on a test case
  }
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);