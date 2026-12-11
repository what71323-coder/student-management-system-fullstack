import { useSocket } from "../context/SocketContext";

interface UserStatusProps {
    userId: string;
}

export default function UserStatus({ userId }: UserStatusProps) {
    const { presenceUsers } = useSocket();
    const presence = presenceUsers[userId];

    if (!presence) {
        return (
            <span className="user-status user-status-unknown">
                <span className="user-status-dot" />
                Status unavailable
            </span>
        );
    }

    const formatLastSeen = (date: string | null) => {
        if (!date) return "Last seen unavailable";

        const lastSeenDate = new Date(date);

        if (Number.isNaN(lastSeenDate.getTime())) {
            return "Last seen unavailable";
        }

        return `Last seen: ${lastSeenDate.toLocaleString()}`;
    };

    return (
        <span
            className={`user-status ${
                presence.isOnline ? "user-status-online" : "user-status-offline"
            }`}
            title={
                presence.isOnline
                    ? "User is currently online"
                    : formatLastSeen(presence.lastSeen)
            }
        >
            <span className="user-status-dot" />
            {presence.isOnline ? "Online" : "Offline"}
            {!presence.isOnline && presence.lastSeen && (
                <small className="user-last-seen">
                    {formatLastSeen(presence.lastSeen)}
                </small>
            )}
        </span>
    );
}
