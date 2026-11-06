const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  module: {
    type: String,
  },
  preConditions: {
    type: String,
  },
  steps: {
    type: String,
    required: true,
  },
  expectedResult: {
    type: String,
    required: true,
  },
  proofLink: {       // <-- Added field for Image/Screenshot link
    type: String,
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['Draft', 'Pending', 'Passed', 'Failed', 'Blocked'],
    default: 'Draft',
  }
}, { timestamps: true });

module.exports = mongoose.model('TestCase', testCaseSchema);