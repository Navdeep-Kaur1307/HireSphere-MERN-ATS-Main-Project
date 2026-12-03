
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
    getMyNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications
} = require("../controllers/notificationController");

// Get all notifications
router.get("/", protect, getMyNotifications);

// Get unread notification count
router.get("/unread-count", protect, getUnreadCount);

// Mark all notifications as read
router.patch("/mark-all-read", protect, markAllAsRead);

// Mark a single notification as read
router.patch("/:id/read", protect, markAsRead);

// Delete all notifications
router.delete("/", protect, deleteAllNotifications);

// Delete a single notification
router.delete("/:id", protect, deleteNotification);

module.exports = router;
