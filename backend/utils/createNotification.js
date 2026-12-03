
const Notification = require("../models/notificationModel");

const createNotification = async ({
    userId,
    title,
    message,
    type = "system",
    link = ""
}) => {
    if (!userId || !title || !message) {
        throw new Error("User ID, title and message are required");
    }

    const notification = await Notification.create({
        user: userId,
        title,
        message,
        type,
        link
    });

    // Send real-time notification through Socket.IO
    const io = global.io;

    if (io) {
        io.to(userId.toString()).emit(
            "newNotification",
            notification
        );
    }

    return notification;
};

module.exports = createNotification;
