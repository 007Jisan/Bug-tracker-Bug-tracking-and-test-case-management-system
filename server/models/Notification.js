const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, enum: ['ASSIGNED', 'STATUS_CHANGE', 'COMMENT', 'MENTION'], required: true },
  message: { type: String, required: true },
  bug: { type: mongoose.Schema.Types.ObjectId, ref: 'Bug' },
  testCase: { type: mongoose.Schema.Types.ObjectId, ref: 'TestCase' },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);