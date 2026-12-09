const express = require('express');
const router = express.Router();
const multer = require('multer');
const { createTestCase, getAllTestCases, getTestCasesByProject, updateTestCase, deleteTestCase, importTestCasesCSV } = require('../controllers/testCaseController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Use memory storage so CSV import works on Vercel's read-only filesystem
const upload = multer({ storage: multer.memoryStorage() });

// Get all test cases (Module 4, Row 4) - Accessible to all roles (Read-Only for Developer & Manager)
router.get('/', protect, getAllTestCases);

// Get all test cases for a specific project
router.get('/project/:projectId', protect, getTestCasesByProject);

// Import test cases via CSV (Module 4, Row 9) - ONLY Admin & Tester
router.post('/import', protect, authorize('Tester', 'Admin'), upload.single('csvFile'), importTestCasesCSV);

// Create test cases (Module 4, Row 1) - ONLY Admin & Tester
router.post('/', protect, authorize('Tester', 'Admin'), createTestCase);

// Edit test case details (Module 4, Row 2) - ONLY Admin & Tester
router.put('/:id', protect, authorize('Tester', 'Admin'), updateTestCase);

// Delete test case (Module 4, Row 3) - ONLY Admin & Tester
router.delete('/:id', protect, authorize('Tester', 'Admin'), deleteTestCase);

module.exports = router;