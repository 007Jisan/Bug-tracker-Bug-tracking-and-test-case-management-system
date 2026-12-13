const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    // নাম Manager রাখা হলো UI ঠিক রাখার জন্য, কিন্তু রুলস PDF এর Project Manager এর হবে
    enum: ['Admin', 'Manager', 'Tester', 'Developer'],
    default: 'Tester',
  },
  authProvider: { type: String, default: 'local' },
  providerId: { type: String },
  profilePic: { type: String, default: '' },
  isVerified: { type: Boolean, default: true },
  otp: { type: String, default: '' },
  otpExpires: { type: Date }
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  if (this.password && this.password.startsWith('$2')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

module.exports = mongoose.model('User', userSchema);