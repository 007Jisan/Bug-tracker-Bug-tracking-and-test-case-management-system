const mongoose = require('mongoose');

const bugSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  stepsToReproduce: {
    type: String,
    required: true,
  },
  environmentDetails: {
    type: String,
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true, 
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  testCase: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TestCase',
  },
  proofLink: {       // <-- Added field for Image/Screenshot link
    type: String,
  },
  severity: {
    type: String,
    enum: [
      'Critical (System Crash/Data Loss)', 
      'High (Major Feature Broken)', 
      'Medium (Workaround Available)', 
      'Low (Cosmetic/Minor)'
    ],
    default: 'Medium (Workaround Available)',
  },
  priority: {
    type: String,
    enum: [
      'P1 - Resolve Immediately', 
      'P2 - Resolve Next Patch', 
      'P3 - Standard Backlog', 
      'P4 - Low Priority'
    ],
    default: 'P3 - Standard Backlog',
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Fixed', 'Retest', 'Closed'],
    default: 'Open',
  }
}, { timestamps: true });

module.exports = mongoose.model('Bug', bugSchema);