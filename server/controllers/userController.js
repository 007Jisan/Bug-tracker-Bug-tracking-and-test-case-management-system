const User = require('../models/User'); 
const bcrypt = require('bcryptjs'); // বর্তমান পাসওয়ার্ড চেক করার জন্য

// @desc    Get all users for dropdowns & admin panel
// @route   GET /api/users
// @access  Private (Logged in users)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching users', error: error.message });
  }
};

// @desc    Update User Role
// @route   PUT /api/users/:id/role
// @access  Private (Admin Only)
const updateUserRole = async (req, res) => {
  try {
    if (req.user && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Only Admins can change roles.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = req.body.role || user.role;
    const updatedUser = await user.save();

    res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error updating role', error: error.message });
  }
};

// @desc    Update User Profile (Name & Email)
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;

    const updatedUser = await user.save();

    res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error updating profile', error: error.message });
  }
};

// @desc    Update User Password
// @route   PUT /api/users/profile/password
// @access  Private
const updatePassword = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // বর্তমান পাসওয়ার্ড সঠিক কি না তা চেক করা
    const isMatch = await bcrypt.compare(req.body.currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect current password' });
    }

    // নতুন পাসওয়ার্ড সেট করা 
    // (আমরা ধরে নিচ্ছি আপনার User মডেলে pre('save') হুক আছে যা পাসওয়ার্ড অটোমেটিক হ্যাশ করে নেয়)
    user.password = req.body.newPassword;
    await user.save();

    res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error updating password', error: error.message });
  }
};

module.exports = { getAllUsers, updateUserRole, updateProfile, updatePassword };