import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "./AuthContext";

export interface PresenceUser {
    userId: string;
    name: string;
    isOnline: boolean;
    lastSeen: string | null;
}

interface SocketContextType {
    socket: Socket | null;
    connected: boolean;
    presenceUsers: Record<string, PresenceUser>;
}

const SocketContext = createContext<SocketContextType>({
    socket: null,
    connected: false,
    presenceUsers: {}
});

export function SocketProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [socket, setSocket] = useState<Socket | null>(null);
    const [connected, setConnected] = useState(false);
    const [presenceUsers, setPresenceUsers] = useState<Record<string, PresenceUser>>({});

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!user || !token) {
            setConnected(false);
            setSocket(null);
            setPresenceUsers({});
            return;
        }

        const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
        const socketUrl =
            import.meta.env.VITE_SOCKET_URL ||
            apiUrl.replace(/\/api\/?$/, "");

        const newSocket = io(socketUrl, {
            auth: { token },
            reconnection: true,
            reconnectionAttempts: 10,
            reconnectionDelay: 1000,
            timeout: 10000
        });

        newSocket.on("connect", () => {
            setConnected(true);
            console.log("Socket connected:", newSocket.id);
        });

        newSocket.on("disconnect", (reason) => {
            setConnected(false);
            console.log("Socket disconnected:", reason);
        });

        newSocket.on("connect_error", (error) => {
            setConnected(false);
            console.error("Socket connection error:", error.message);
        });

        // Receive current online/offline users
        newSocket.on("presence:list", (users: PresenceUser[]) => {
            setPresenceUsers(
                Object.fromEntries(users.map(item => [item.userId, item]))
            );
        });

        // Receive live status changes
        newSocket.on("presence:update", (updatedUser: PresenceUser) => {
            setPresenceUsers(previous => ({
                ...previous,
                [updatedUser.userId]: updatedUser
            }));
        });

        setSocket(newSocket);

        return () => {
            newSocket.removeAllListeners();
            newSocket.disconnect();
            setConnected(false);
            setSocket(null);
            setPresenceUsers({});
        };
    }, [user?.id]);

    return (
        <SocketContext.Provider value={{ socket, connected, presenceUsers }}>
            {children}
        </SocketContext.Provider>
    );
}

export function useSocket() {
    return useContext(SocketContext);
}
