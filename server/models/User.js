const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    // Password is only required if the user signs up normally (local)
    required: function() { return this.authProvider === 'local'; }
  },
  role: {
    type: String,
    enum: ['Admin', 'Manager', 'Tester', 'Developer'],
    default: 'Developer',
  },
  authProvider: {
    type: String,
    enum: ['local', 'google', 'github'],
    default: 'local',
  },
  providerId: {
    type: String, // Stores the unique ID from Google or GitHub
  },
  avatar: {
    type: String,
    default: '', // Stores the user's profile picture URL
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);