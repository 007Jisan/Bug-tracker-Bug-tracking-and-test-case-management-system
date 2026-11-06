const express = require('express');
const router = express.Router();
const { getAllUsers, updateUserRole, updateProfile, updatePassword } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// Profile Routes (MUST be above /:id routes to prevent cast errors)
router.put('/profile', protect, updateProfile);
router.put('/profile/password', protect, updatePassword);

// Fetch all users
router.get('/', protect, getAllUsers);

// Update user role (Admin only)
router.put('/:id/role', protect, updateUserRole);

module.exports = router;