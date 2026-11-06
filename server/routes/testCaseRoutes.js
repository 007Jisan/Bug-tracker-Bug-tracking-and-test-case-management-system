const express = require('express');
const router = express.Router();
const { createTestCase, getAllTestCases, getTestCasesByProject, updateTestCase, deleteTestCase } = require('../controllers/testCaseController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Get all test cases
router.get('/', protect, getAllTestCases);

// Get all test cases for a specific project
router.get('/project/:projectId', protect, getTestCasesByProject);

// Only Testers, Managers, and Admins can create test cases
router.post('/', protect, authorize('Tester', 'Manager', 'Admin'), createTestCase);

// Edit test case details
router.put('/:id', protect, authorize('Tester', 'Manager', 'Admin'), updateTestCase);

// Delete test case
router.delete('/:id', protect, authorize('Tester', 'Manager', 'Admin'), deleteTestCase);

module.exports = router;