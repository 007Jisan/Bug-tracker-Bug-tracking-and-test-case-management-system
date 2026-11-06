const Comment = require('../models/Comment');
const Bug = require('../models/Bug');
const User = require('../models/User');
const { createNotification } = require('../utils/notificationService');

const addComment = async (req, res) => {
  try {
    const { bugId, testCaseId, text } = req.body;
    const commentData = {
      text,
      author: req.user._id
    };
    if (bugId) commentData.bug = bugId;
    if (testCaseId) commentData.testCase = testCaseId;

    const comment = await Comment.create(commentData);
    await comment.populate('author', 'name email role');

    // Notify bug assignee/reporter on new comment
    if (bugId) {
      const bug = await Bug.findById(bugId).populate('assignedTo reporter', 'name email');
      if (bug) {
        if (bug.assignedTo && bug.assignedTo._id.toString() !== req.user._id.toString()) {
          await createNotification({
            recipientId: bug.assignedTo._id,
            recipientEmail: bug.assignedTo.email,
            senderId: req.user._id,
            type: 'COMMENT',
            message: `${req.user.name} commented on bug "${bug.title}": "${text.slice(0, 50)}..."`,
            bugId: bug._id
          });
        }
        if (bug.reporter && bug.reporter._id.toString() !== req.user._id.toString()) {
          await createNotification({
            recipientId: bug.reporter._id,
            recipientEmail: bug.reporter.email,
            senderId: req.user._id,
            type: 'COMMENT',
            message: `${req.user.name} commented on your reported bug "${bug.title}"`,
            bugId: bug._id
          });
        }
      }
    }

    // Detect @mentions (e.g., @Jisan or @Admin)
    const mentionMatches = text.match(/@(\w+)/g);
    if (mentionMatches) {
      const allUsers = await User.find({}, 'name email');
      for (const match of mentionMatches) {
        const usernameQuery = match.substring(1).toLowerCase();
        const mentionedUser = allUsers.find(u => u.name.toLowerCase().includes(usernameQuery));
        if (mentionedUser && mentionedUser._id.toString() !== req.user._id.toString()) {
          await createNotification({
            recipientId: mentionedUser._id,
            recipientEmail: mentionedUser.email,
            senderId: req.user._id,
            type: 'MENTION',
            message: `${req.user.name} mentioned you in a comment: "${text.slice(0, 60)}"`,
            bugId: bugId || undefined,
            testCaseId: testCaseId || undefined
          });
        }
      }
    }

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: 'Server Error adding comment', error: error.message });
  }
};

const getCommentsByBug = async (req, res) => {
  try {
    const comments = await Comment.find({ bug: req.params.bugId })
      .populate('author', 'name email role')
      .sort({ createdAt: 1 });
    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// Update own comment (Module 7 #4)
const updateComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to edit this comment' });
    }

    comment.text = req.body.text;
    await comment.save();
    await comment.populate('author', 'name email role');
    res.status(200).json(comment);
  } catch (error) {
    res.status(500).json({ message: 'Error updating comment', error: error.message });
  }
};

// Delete own comment (Module 7 #4)
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    await comment.deleteOne();
    res.status(200).json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting comment', error: error.message });
  }
};

module.exports = { addComment, getCommentsByBug, updateComment, deleteComment };