const TestCase = require('../models/TestCase');

// @desc    Create a new test case
// @route   POST /api/testcases
// @access  Private (Tester, Manager, Admin)
const createTestCase = async (req, res) => {
  try {
    // proofLink added here
    const { title, project, module: moduleName, preConditions, steps, expectedResult, proofLink } = req.body;

    const testCase = await TestCase.create({
      title,
      project, 
      author: req.user._id, 
      module: moduleName,
      preConditions,
      steps,
      expectedResult,
      proofLink, // <-- Image/Screenshot link saved to DB
    });

    await testCase.populate('author', 'name email role');

    res.status(201).json(testCase);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all test cases
// @route   GET /api/testcases
// @access  Private (All Roles)
const getAllTestCases = async (req, res) => {
  try {
    const testCases = await TestCase.find()
      .populate('author', 'name email role')
      .populate('project', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json(testCases);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all test cases for a specific project
// @route   GET /api/testcases/project/:projectId
// @access  Private (All Roles)
const getTestCasesByProject = async (req, res) => {
  try {
    const testCases = await TestCase.find({ project: req.params.projectId })
      .populate('author', 'name email role')
      .populate('project', 'name');
      
    res.status(200).json(testCases);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update test case details (Edit)
// @route   PUT /api/testcases/:id
// @access  Private
const updateTestCase = async (req, res) => {
  try {
    const updatedTestCase = await TestCase.findByIdAndUpdate(
      req.params.id, 
      req.body, // Automatically updates proofLink if passed from frontend
      { new: true, runValidators: true }
    )
    .populate('author', 'name email role')
    .populate('project', 'name');

    if (!updatedTestCase) return res.status(404).json({ message: 'Test case not found' });
    res.status(200).json(updatedTestCase);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete a test case
// @route   DELETE /api/testcases/:id
// @access  Private (Tester, Manager, Admin)
const deleteTestCase = async (req, res) => {
  try {
    const testCase = await TestCase.findById(req.params.id);
    
    if (!testCase) {
      return res.status(404).json({ message: 'Test case not found' });
    }

    await testCase.deleteOne();
    res.status(200).json({ message: 'Test case deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error deleting test case', error: error.message });
  }
};

module.exports = { createTestCase, getAllTestCases, getTestCasesByProject, updateTestCase, deleteTestCase };