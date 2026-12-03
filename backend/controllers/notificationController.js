
const Notification = require("../models/notificationModel");

// Get All Notifications
const getMyNotifications = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            unreadOnly
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));

        const filter = {
            user: req.user.id
        };

        if (unreadOnly === "true") {
            filter.isRead = false;
        }

        const [notifications, totalNotifications, unreadCount] =
            await Promise.all([
                Notification.find(filter)
                    .sort({ createdAt: -1 })
                    .skip((currentPage - 1) * pageLimit)
                    .limit(pageLimit),

                Notification.countDocuments(filter),

                Notification.countDocuments({
                    user: req.user.id,
                    isRead: false
                })
            ]);

        return res.status(200).json({
            success: true,
            totalNotifications,
            unreadCount,
            currentPage,
            totalPages: Math.ceil(totalNotifications / pageLimit),
            notifications
        });

    } catch (error) {
        console.error("Get Notifications Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch notifications"
        });
    }
};

// Get Unread Notification Count
const getUnreadCount = async (req, res) => {
    try {
        const unreadCount = await Notification.countDocuments({
            user: req.user.id,
            isRead: false
        });

        return res.status(200).json({
            success: true,
            unreadCount
        });

    } catch (error) {
        console.error("Unread Count Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch unread notification count"
        });
    }
};

// Mark Single Notification as Read
const markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                isRead: true
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        console.error("Mark Notification Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update notification"
        });
    }
};

// Mark All Notifications as Read
const markAllAsRead = async (req, res) => {
    try {
        const result = await Notification.updateMany(
            {
                user: req.user.id,
                isRead: false
            },
            {
                $set: { isRead: true }
            }
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read",
            modifiedCount: result.modifiedCount
        });

    } catch (error) {
        console.error("Mark All Notifications Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update notifications"
        });
    }
};

// Delete Single Notification
const deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully"
        });

    } catch (error) {
        console.error("Delete Notification Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to delete notification"
        });
    }
};

// Delete All Notifications
const deleteAllNotifications = async (req, res) => {
    try {
        const result = await Notification.deleteMany({
            user: req.user.id
        });

        return res.status(200).json({
            success: true,
            message: "All notifications deleted successfully",
            deletedCount: result.deletedCount
        });

    } catch (error) {
        console.error("Delete All Notifications Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to delete notifications"
        });
    }
};

module.exports = {
    getMyNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications
};
