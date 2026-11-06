const Bug = require('../models/Bug');
const TestCase = require('../models/TestCase');
const ActivityLog = require('../models/ActivityLog');
const { createNotification } = require('../utils/notificationService');

// @desc    Create a new bug
// @route   POST /api/bugs
const createBug = async (req, res) => {
  try {
    const { title, stepsToReproduce, environmentDetails, priority, project, assignedTo, testCase, severity } = req.body;
    let proofLink = req.body.proofLink || '';

    if (req.file) {
      proofLink = req.file.path;
    }

    if (testCase) {
      await TestCase.findByIdAndUpdate(testCase, { status: 'Failed' });
    }

    const bug = await Bug.create({
      title, 
      stepsToReproduce, 
      environmentDetails, 
      priority, 
      project, 
      reporter: req.user._id, 
      assignedTo, 
      testCase, 
      severity,
      proofLink 
    });

    await bug.populate('project', 'name');
    await bug.populate('reporter', 'name email role');
    if (assignedTo) {
      await bug.populate('assignedTo', 'name email role');
    }

    // 1. Record Audit Trail
    await ActivityLog.create({
      bug: bug._id,
      user: req.user._id,
      action: 'Bug Reported',
      details: `Reported bug with severity "${severity.split(' ')[0]}" and status "Open".`
    });

    // 2. Send Notification if assigned to a Developer
    if (bug.assignedTo) {
      await createNotification({
        recipientId: bug.assignedTo._id,
        recipientEmail: bug.assignedTo.email,
        senderId: req.user._id,
        type: 'ASSIGNED',
        message: `${req.user.name} assigned you a new bug: "${bug.title}"`,
        bugId: bug._id
      });
    }

    res.status(201).json(bug);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all bugs
// @route   GET /api/bugs
const getAllBugs = async (req, res) => {
  try {
    const bugs = await Bug.find()
      .populate('project', 'name')
      .populate('reporter', 'name email role')
      .populate('assignedTo', 'name email role')
      .populate('testCase', 'title expectedResult')
      .sort({ createdAt: -1 });
    res.status(200).json(bugs);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get bugs by project
// @route   GET /api/bugs/project/:projectId
const getBugsByProject = async (req, res) => {
  try {
    const bugs = await Bug.find({ project: req.params.projectId })
      .populate('project', 'name')
      .populate('reporter', 'name email role')
      .populate('assignedTo', 'name email role')
      .populate('testCase', 'title expectedResult');
    res.status(200).json(bugs);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update bug status (Used by Kanban Drag & Drop)
// @route   PUT /api/bugs/:id/status
const updateBugStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const bug = await Bug.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('reporter', 'name email');

    if (!bug) return res.status(404).json({ message: 'Bug not found' });

    const oldStatus = bug.status;
    bug.status = status;
    const updatedBug = await bug.save();

    if (oldStatus !== status) {
      // 1. Record Audit Trail
      await ActivityLog.create({
        bug: bug._id,
        user: req.user._id,
        action: 'Status Changed',
        details: `Moved status from "${oldStatus}" to "${status}".`
      });

      // 2. Notify Assignee
      if (bug.assignedTo) {
        await createNotification({
          recipientId: bug.assignedTo._id,
          recipientEmail: bug.assignedTo.email,
          senderId: req.user._id,
          type: 'STATUS_CHANGE',
          message: `${req.user.name} changed status of "${bug.title}" from ${oldStatus} to ${status}`,
          bugId: bug._id
        });
      }

      // 3. Notify Reporter
      if (bug.reporter) {
        await createNotification({
          recipientId: bug.reporter._id,
          recipientEmail: bug.reporter.email,
          senderId: req.user._id,
          type: 'STATUS_CHANGE',
          message: `${req.user.name} updated status of your reported bug "${bug.title}" to ${status}`,
          bugId: bug._id
        });
      }
    }

    res.status(200).json(updatedBug);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update full bug details
// @route   PUT /api/bugs/:id
const updateBug = async (req, res) => {
  try {
    const oldBug = await Bug.findById(req.params.id).populate('assignedTo', 'name email');
    if (!oldBug) return res.status(404).json({ message: 'Bug not found' });

    let updateData = { ...req.body };
    if (req.file) {
      updateData.proofLink = req.file.path;
    }

    const updatedBug = await Bug.findByIdAndUpdate(
      req.params.id, 
      updateData, 
      { new: true, runValidators: true }
    )
    .populate('project', 'name')
    .populate('reporter', 'name email role')
    .populate('assignedTo', 'name email role')
    .populate('testCase', 'title expectedResult');

    // Track exact changes for Audit Trail
    let changes = [];
    if (updateData.status && oldBug.status !== updateData.status) {
      changes.push(`Status: "${oldBug.status}" → "${updateData.status}"`);
      
      // Notify Reporter on status change
      if (updatedBug.reporter) {
        await createNotification({
          recipientId: updatedBug.reporter._id,
          recipientEmail: updatedBug.reporter.email,
          senderId: req.user._id,
          type: 'STATUS_CHANGE',
          message: `${req.user.name} updated status of "${updatedBug.title}" to ${updateData.status}`,
          bugId: updatedBug._id
        });
      }
    }

    if (updateData.severity && oldBug.severity !== updateData.severity) {
      changes.push(`Severity changed to "${updateData.severity.split(' ')[0]}"`);
    }

    const oldAssigneeId = oldBug.assignedTo?._id?.toString() || '';
    const newAssigneeId = updateData.assignedTo || '';
    if (oldAssigneeId !== newAssigneeId) {
      changes.push(`Assignee updated to "${updatedBug.assignedTo?.name || 'Unassigned'}"`);
      
      // Notify newly assigned Developer
      if (updatedBug.assignedTo) {
        await createNotification({
          recipientId: updatedBug.assignedTo._id,
          recipientEmail: updatedBug.assignedTo.email,
          senderId: req.user._id,
          type: 'ASSIGNED',
          message: `${req.user.name} assigned you to bug: "${updatedBug.title}"`,
          bugId: updatedBug._id
        });
      }
    }

    if (req.file) {
      changes.push(`Attached a new proof screenshot`);
    }

    await ActivityLog.create({
      bug: updatedBug._id,
      user: req.user._id,
      action: 'Bug Updated',
      details: changes.length > 0 ? changes.join(' | ') : 'Updated bug details.'
    });

    res.status(200).json(updatedBug);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete bug
// @route   DELETE /api/bugs/:id
const deleteBug = async (req, res) => {
  try {
    const bug = await Bug.findById(req.params.id);
    if (!bug) return res.status(404).json({ message: 'Bug not found' });

    await ActivityLog.deleteMany({ bug: bug._id });
    await bug.deleteOne();
    res.status(200).json({ message: 'Bug deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error deleting bug', error: error.message });
  }
};

// @desc    Get activity logs for a bug
// @route   GET /api/bugs/:id/logs
const getBugLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find({ bug: req.params.id })
      .populate('user', 'name role')
      .sort({ createdAt: -1 });
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching logs', error: error.message });
  }
};

module.exports = { createBug, getAllBugs, getBugsByProject, updateBugStatus, updateBug, deleteBug, getBugLogs };