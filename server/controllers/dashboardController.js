const Bug = require('../models/Bug');
const Project = require('../models/Project');
const TestCase = require('../models/TestCase');

// @desc    Get dashboard statistics for charts
// @route   GET /api/dashboard
// @access  Private (All Roles)
const getDashboardStats = async (req, res) => {
  try {
    const totalProjects = await Project.countDocuments();
    const totalBugs = await Bug.countDocuments();
    const totalTestCases = await TestCase.countDocuments();

    // Group bugs by Status (Open, In Progress, Resolved, Closed)
    const bugsByStatus = await Bug.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Group bugs by Severity (Low, Medium, High, Critical)
    const bugsBySeverity = await Bug.aggregate([
      { $group: { _id: '$severity', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      overview: { totalProjects, totalBugs, totalTestCases },
      charts: { bugsByStatus, bugsBySeverity }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

module.exports = { getDashboardStats };