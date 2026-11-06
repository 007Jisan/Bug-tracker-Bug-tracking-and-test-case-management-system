const express = require('express');
const router = express.Router();
const { getMyNotifications, toggleReadNotification, markAllRead, clearAllNotifications, getSystemActivityLogs } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getMyNotifications);
router.put('/read-all', protect, markAllRead);
router.put('/:id/toggle', protect, toggleReadNotification);
router.delete('/clear', protect, clearAllNotifications);
router.get('/audit-logs', protect, getSystemActivityLogs);

module.exports = router;