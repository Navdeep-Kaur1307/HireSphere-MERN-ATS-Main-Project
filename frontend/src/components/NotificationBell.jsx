
import { useEffect, useState, useCallback } from "react";
import {
    Bell,
    CheckCheck,
    X,
    Trash2
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import API from "../api/axios";
import { useSocket } from "../context/SocketContext";
import { useAuth } from "../context/AuthContext";

function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const { socket } = useSocket();
    const { isAuthenticated, user } = useAuth();

    const navigate = useNavigate();

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead
    ).length;

    // Fetch notifications
    const fetchNotifications = useCallback(async () => {
        if (!isAuthenticated) return;

        try {
            setLoading(true);

            const response = await API.get("/notifications");

            const data =
                response.data.notifications ||
                response.data.data ||
                [];

            setNotifications(
                Array.isArray(data) ? data : []
            );

        } catch (error) {
            console.error(
                "Failed to fetch notifications:",
                error
            );
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        if (!isAuthenticated) {
            setNotifications([]);
            setIsOpen(false);
            return;
        }

        fetchNotifications();
    }, [isAuthenticated, user?._id, fetchNotifications]);

    // Listen for real-time notifications
    useEffect(() => {
        if (!socket || !isAuthenticated) return;

        const handleNewNotification = (notification) => {
            if (!notification?._id) return;

            setNotifications((previous) => {
                const alreadyExists = previous.some(
                    (item) => item._id === notification._id
                );

                if (alreadyExists) return previous;

                return [notification, ...previous];
            });
        };

        socket.on(
            "newNotification",
            handleNewNotification
        );

        return () => {
            socket.off(
                "newNotification",
                handleNewNotification
            );
        };
    }, [socket, isAuthenticated]);

    // Mark single notification as read
    const markAsRead = async (notificationId) => {
        try {
            await API.patch(
                `/notifications/${notificationId}/read`
            );

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification._id === notificationId
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

        } catch (error) {
            console.error(
                "Failed to mark notification as read:",
                error
            );
        }
    };

    // Mark all notifications as read
    const markAllAsRead = async () => {
        try {
            await API.patch(
                "/notifications/mark-all-read"
            );

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    isRead: true
                }))
            );

        } catch (error) {
            console.error(
                "Failed to mark all notifications as read:",
                error
            );
        }
    };

    // Delete single notification
    const deleteNotification = async (notificationId) => {
        try {
            await API.delete(
                `/notifications/${notificationId}`
            );

            setNotifications((previous) =>
                previous.filter(
                    (notification) =>
                        notification._id !== notificationId
                )
            );

        } catch (error) {
            console.error(
                "Failed to delete notification:",
                error
            );
        }
    };

    // Open notification link
    const openNotification = async (notification) => {
        if (!notification.isRead) {
            await markAsRead(notification._id);
        }

        setIsOpen(false);

        if (notification.link) {
            navigate(notification.link);
        }
    };

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="notification-container">

            <button
                className="notification-bell"
                onClick={() =>
                    setIsOpen((previous) => !previous)
                }
                aria-label={`Notifications, ${unreadCount} unread`}
                aria-expanded={isOpen}
                type="button"
            >
                <Bell size={21} />

                {unreadCount > 0 && (
                    <span className="notification-count">
                        {unreadCount > 99
                            ? "99+"
                            : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="notification-dropdown">

                    <div className="notification-header">
                        <h3>Notifications</h3>

                        <div className="notification-header-actions">
                            {unreadCount > 0 && (
                                <button
                                    className="mark-all-read"
                                    onClick={markAllAsRead}
                                    type="button"
                                >
                                    <CheckCheck size={15} />
                                    Mark all read
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close notifications"
                            >
                                <X size={17} />
                            </button>
                        </div>
                    </div>

                    <div className="notification-list">

                        {loading ? (
                            <p className="notification-empty">
                                Loading notifications...
                            </p>
                        ) : notifications.length === 0 ? (
                            <p className="notification-empty">
                                No notifications yet.
                            </p>
                        ) : (
                            notifications.map((notification) => (
                                <div
                                    key={notification._id}
                                    className={`notification-item ${
                                        !notification.isRead
                                            ? "unread"
                                            : ""
                                    }`}
                                >
                                    <button
                                        type="button"
                                        className="notification-content"
                                        onClick={() =>
                                            openNotification(notification)
                                        }
                                    >
                                        <strong>
                                            {notification.title ||
                                                "Notification"}
                                        </strong>

                                        <p>
                                            {notification.message ||
                                                "You have a new notification."}
                                        </p>

                                        {notification.createdAt && (
                                            <small>
                                                {new Date(
                                                    notification.createdAt
                                                ).toLocaleString()}
                                            </small>
                                        )}
                                    </button>

                                    <div className="notification-actions">

                                        {!notification.isRead && (
                                            <button
                                                className="mark-read-btn"
                                                onClick={() =>
                                                    markAsRead(
                                                        notification._id
                                                    )
                                                }
                                                type="button"
                                            >
                                                Mark read
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                deleteNotification(
                                                    notification._id
                                                )
                                            }
                                            aria-label="Delete notification"
                                        >
                                            <Trash2 size={15} />
                                        </button>

                                    </div>
                                </div>
                            ))
                        )}

                    </div>
                </div>
            )}
        </div>
    );
}

export default NotificationBell;
