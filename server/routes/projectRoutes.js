const express = require('express');
const router = express.Router();
const { createProject, getProjects, updateProject, deleteProject } = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Get all projects is accessible to any logged-in user
router.get('/', protect, getProjects);

// Only Admins and Managers can create projects
router.post('/', protect, authorize('Admin', 'Manager'), createProject);

// Only Admins and Managers can update a project
router.put('/:id', protect, authorize('Admin', 'Manager'), updateProject);

// Only Admins and Managers can delete a project
router.delete('/:id', protect, authorize('Admin', 'Manager'), deleteProject);

module.exports = router;