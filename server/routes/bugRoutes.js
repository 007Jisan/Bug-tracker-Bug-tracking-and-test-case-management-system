const express = require('express');
const router = express.Router();
const { createBug, getAllBugs, getBugsByProject, updateBugStatus, updateBug, deleteBug, getBugLogs } = require('../controllers/bugController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Get all bugs (Access: All roles)
router.get('/', protect, getAllBugs);

// Get all bugs for a project (Access: All roles)
router.get('/project/:projectId', protect, getBugsByProject);

// Get audit trail for a specific bug (Access: All roles)
router.get('/:id/logs', protect, getBugLogs);

// Report bug (Module 6, Row 1) - ONLY Tester & Admin can create bugs
router.post('/', protect, authorize('Tester', 'Admin'), upload.single('proofImage'), createBug);

// Update bug status (Module 6, Row 7) - All roles can update status
router.put('/:id/status', protect, authorize('Developer', 'Tester', 'Manager', 'Admin'), updateBugStatus);

// Edit bug details (Module 6, Row 2) - Admin, Tester, and Developer can edit
router.put('/:id', protect, authorize('Tester', 'Developer', 'Admin'), upload.single('proofImage'), updateBug);

// Delete bug (Module 6, Row 3) - ONLY Admin can delete a bug
router.delete('/:id', protect, authorize('Admin'), deleteBug);

module.exports = router;