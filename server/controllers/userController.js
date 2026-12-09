const User = require('../models/User'); 
const bcrypt = require('bcryptjs');

// @desc    Get all users for dropdowns & admin panel
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching users', error: error.message });
  }
};

// @desc    Update User Role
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

// @desc    Update User Profile (Name, Email, Profile Pic & Remove)
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;

    // Multer থেকে পাওয়া নতুন ছবি সেভ করার লজিক
    if (req.file && req.file.path) {
      user.profilePic = req.file.path;
    } 
    // যদি ফ্রন্টএন্ড থেকে ছবি রিমুভ করার রিকোয়েস্ট আসে
    else if (req.body.removeProfilePic === 'true') {
      user.profilePic = '';
    }

    const updatedUser = await user.save();

    res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      profilePic: updatedUser.profilePic, 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error updating profile', error: error.message });
  }
};

// @desc    Update User Password
const updatePassword = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(req.body.currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect current password' });
    }

    user.password = req.body.newPassword;
    await user.save();

    res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error updating password', error: error.message });
  }
};

module.exports = { getAllUsers, updateUserRole, updateProfile, updatePassword };