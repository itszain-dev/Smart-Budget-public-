const express = require('express');
const router = express.Router();
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification
} = require('../controllers/notificationController');
const protect = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.get('/', getNotifications);
router.patch('/mark-all-read', markAllAsRead);
router.patch('/:id', markAsRead);
router.delete('/:id', deleteNotification);

module.exports = router;
