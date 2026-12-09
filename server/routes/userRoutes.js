const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getAllUsers, updateUserRole, updateProfile, updatePassword } = require('../controllers/userController');
// authorize মিডলওয়্যারটি ইমপোর্ট করা হলো
const { protect, authorize } = require('../middleware/authMiddleware'); 

// Multer Setup (সরাসরি এখানেই কনফিগার করা হলো)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // ছবিগুলো server/uploads ফোল্ডারে সেভ হবে
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); // নামের শেষে ইউনিক টাইম বসবে
  }
});
const upload = multer({ storage: storage });

// Profile Routes - All logged in users can edit their profile (Module 12, Row 1)
router.put('/profile', protect, upload.single('profilePic'), updateProfile);
router.put('/profile/password', protect, updatePassword);

// Fetch all users (Accessible to all for assigning bugs/projects dropdowns)
router.get('/', protect, getAllUsers);

// Update user role (Module 2, Row 4) - STRICTLY Admin only
router.put('/:id/role', protect, authorize('Admin'), updateUserRole);

module.exports = router;