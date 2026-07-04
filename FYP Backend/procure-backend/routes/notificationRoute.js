const express = require('express');
const router = express.Router();
const { auth } = require('../src/middleware/auth');
const {
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll
} = require('../src/controllers/notificationController');

// GET    /api/notifications           — list notifications for current user
router.get('/', auth, getNotifications);

// PATCH  /api/notifications/read-all  — mark all as read
router.patch('/read-all', auth, markAllAsRead);

// PATCH  /api/notifications/:id/read  — mark single as read
router.patch('/:id/read', auth, markAsRead);

// DELETE /api/notifications/:id       — delete single
router.delete('/:id', auth, deleteNotification);

// DELETE /api/notifications           — clear all
router.delete('/', auth, clearAll);

module.exports = router;
