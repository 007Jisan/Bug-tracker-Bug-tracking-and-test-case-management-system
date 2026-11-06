const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');

// Get logged-in user's notifications
const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .populate('sender', 'name role')
      .populate('bug', 'title')
      .sort({ createdAt: -1 })
      .limit(50);
    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notifications', error: error.message });
  }
};

// Mark single notification as read/unread
const toggleReadNotification = async (req, res) => {
  try {
    const notif = await Notification.findOne({ _id: req.params.id, recipient: req.user._id });
    if (!notif) return res.status(404).json({ message: 'Notification not found' });

    notif.isRead = !notif.isRead;
    await notif.save();
    res.status(200).json(notif);
  } catch (error) {
    res.status(500).json({ message: 'Error updating notification', error: error.message });
  }
};

// Mark all as read
const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
    res.status(200).json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Error marking all read', error: error.message });
  }
};

// Clear all notifications
const clearAllNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({ recipient: req.user._id });
    res.status(200).json({ message: 'Notifications cleared' });
  } catch (error) {
    res.status(500).json({ message: 'Error clearing notifications', error: error.message });
  }
};

// System-wide & User-specific Audit Log (Module 2 #8 & Module 12 #5)
const getSystemActivityLogs = async (req, res) => {
  try {
    const filter = req.query.userId ? { user: req.query.userId } : {};
    const logs = await ActivityLog.find(filter)
      .populate('user', 'name email role')
      .populate('bug', 'title status')
      .sort({ createdAt: -1 })
      .limit(100);
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching system activity logs', error: error.message });
  }
};

module.exports = { getMyNotifications, toggleReadNotification, markAllRead, clearAllNotifications, getSystemActivityLogs };