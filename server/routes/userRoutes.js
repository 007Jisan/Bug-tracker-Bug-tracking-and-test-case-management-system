const express = require('express');
const router = express.Router();
const { getAllUsers, updateUserRole, updateProfile, updatePassword } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Profile Routes - All logged in users can edit their profile (Module 12, Row 1)
router.put('/profile', protect, upload.single('profilePic'), updateProfile);
router.put('/profile/password', protect, updatePassword);

// Fetch all users (Accessible to all for assigning bugs/projects dropdowns)
router.get('/', protect, getAllUsers);

// Update user role (Module 2, Row 4) - STRICTLY Admin only
router.put('/:id/role', protect, authorize('Admin'), updateUserRole);

module.exports = router;