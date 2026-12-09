import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useSocket } from "../context/SocketContext";

interface NotificationItem {
    _id: string;
    type: string;
    title: string;
    message: string;
    studentId?: string;
    studentName?: string;
    isRead: boolean;
    createdAt: string;
}

function getNotifications(payload: any): NotificationItem[] {
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.data?.notifications)) return payload.data.notifications;
    if (Array.isArray(payload?.notifications)) return payload.notifications;
    return [];
}

export default function NotificationBell() {
    const { socket } = useSocket();
    const [open, setOpen] = useState(false);
    const [items, setItems] = useState<NotificationItem[]>([]);
    const [unread, setUnread] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function loadNotifications() {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/notifications");
            const payload = response.data;
            const notifications = getNotifications(payload);

            setItems(notifications);

            const countFromList = notifications.filter(
                (item) => !item.isRead
            ).length;

            const count =
                payload?.unreadCount ??
                payload?.data?.unreadCount ??
                payload?.data?.unread ??
                countFromList;

            setUnread(Number(count));

        } catch {
            setError("Could not load notifications.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadNotifications();
    }, []);

    useEffect(() => {
        if (!socket) return;

        const handleNewNotification = (notification: NotificationItem) => {
            if (!notification?._id) {
                void loadNotifications();
                return;
            }

            setItems(current => {
                if (current.some(item => item._id === notification._id)) {
                    return current;
                }
                return [notification, ...current].slice(0, 50);
            });

            if (!notification.isRead) {
                setUnread(current => current + 1);
            }
        };

        socket.on("notification:new", handleNewNotification);

        return () => {
            socket.off("notification:new", handleNewNotification);
        };
    }, [socket]);

    async function markRead(id: string) {
        try {
            await api.patch(`/notifications/${id}/read`);

            setItems(current =>
                current.map(item =>
                    item._id === id ? { ...item, isRead: true } : item
                )
            );

            setUnread(current => Math.max(0, current - 1));
        } catch {
            setError("Could not mark notification as read.");
        }
    }

    async function markAllRead() {
        try {
            await api.patch("/notifications/read-all");

            setItems(current =>
                current.map(item => ({ ...item, isRead: true }))
            );
            setUnread(0);
        } catch {
            setError("Could not mark all notifications as read.");
        }
    }

    return (
        <div className="notification-wrapper">
            <button
                type="button"
                className="notification-bell"
                onClick={() => {
                    setOpen(current => !current);
                    if (!open) void loadNotifications();
                }}
                aria-label="Notifications"
            >
                Notifications
                {unread > 0 && (
                    <span className="notification-count">
                        {unread > 99 ? "99+" : unread}
                    </span>
                )}
            </button>

            {open && (
                <div className="notification-dropdown">
                    <div className="notification-header">
                        <strong>Notifications</strong>
                        <button
                            type="button"
                            onClick={() => void markAllRead()}
                            disabled={unread === 0}
                        >
                            Mark all read
                        </button>
                    </div>

                    {error && <p className="notification-error">{error}</p>}
                    {loading && <p>Loading notifications...</p>}

                    {!loading && items.length === 0 && (
                        <p className="notification-empty">No notifications yet.</p>
                    )}

                    <div className="notification-items">
                        {items.map(item => (
                            <div
                                key={item._id}
                                className={`notification-item ${item.isRead ? "read" : "unread"}`}
                            >
                                <div>
                                    <strong>{item.title}</strong>
                                    <p>{item.message}</p>
                                    <small>
                                        {item.createdAt
                                            ? new Date(item.createdAt).toLocaleString()
                                            : ""}
                                    </small>
                                </div>

                                {!item.isRead && (
                                    <button
                                        type="button"
                                        onClick={() => void markRead(item._id)}
                                    >
                                        Mark read
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
