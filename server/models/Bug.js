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
    // enum কড়াকড়ি তুলে দেওয়া হলো যাতে ফ্রন্টএন্ডের যেকোনো ভ্যালু সাপোর্ট করে
    default: 'Medium',
  },
  priority: {
    type: String,
    // enum কড়াকড়ি তুলে দেওয়া হলো যাতে P1 - Immediate Fix সহ সব সাপোর্ট করে
    default: 'P3 - Standard Backlog',
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Fixed', 'Retest', 'Closed', 'Resolved'], // ڈ্যাশবোর্ডের সাথে সিঙ্ক রাখার জন্য Resolved যোগ করা হলো
    default: 'Open',
  }
}, { timestamps: true });

module.exports = mongoose.model('Bug', bugSchema);