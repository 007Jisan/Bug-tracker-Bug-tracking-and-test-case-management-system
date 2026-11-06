const express = require('express');
const router = express.Router();
const { createBug, getAllBugs, getBugsByProject, updateBugStatus, updateBug, deleteBug, getBugLogs } = require('../controllers/bugController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Get all bugs
router.get('/', protect, getAllBugs);

// Get all bugs for a project
router.get('/project/:projectId', protect, getBugsByProject);

// Get audit trail / activity logs for a specific bug
router.get('/:id/logs', protect, getBugLogs);

// Report bug
router.post('/', protect, authorize('Tester', 'Manager', 'Admin'), upload.single('proofImage'), createBug);

// Update bug status (Kanban Drag & Drop + Lifecycle transition)
router.put('/:id/status', protect, authorize('Developer', 'Tester', 'Manager', 'Admin'), updateBugStatus);

// Edit bug details
router.put('/:id', protect, authorize('Tester', 'Developer', 'Manager', 'Admin'), upload.single('proofImage'), updateBug);

// Delete bug
router.delete('/:id', protect, authorize('Tester', 'Manager', 'Admin'), deleteBug);

module.exports = router;