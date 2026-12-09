const express = require('express');
const router = express.Router();
const { createProject, getProjects, updateProject, deleteProject } = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Get all projects is accessible to any logged-in user
router.get('/', protect, getProjects);

// Only Admins and Managers can create projects (Module 3, Row 1)
router.post('/', protect, authorize('Admin', 'Manager'), createProject);

// Only Admins and Managers can update a project (Module 3, Row 2)
router.put('/:id', protect, authorize('Admin', 'Manager'), updateProject);

// ONLY Admins can delete or archive a project (Module 3, Row 3)
router.delete('/:id', protect, authorize('Admin'), deleteProject);

module.exports = router;