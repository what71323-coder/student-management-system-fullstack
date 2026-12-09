import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "./AuthContext";

interface SocketContextType {
    socket: Socket | null;
    connected: boolean;
}

const SocketContext = createContext<SocketContextType>({
    socket: null,
    connected: false
});

export function SocketProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [socket, setSocket] = useState<Socket | null>(null);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!user || !token) {
            setConnected(false);
            setSocket(null);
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

        setSocket(newSocket);

        return () => {
            newSocket.removeAllListeners();
            newSocket.disconnect();
            setConnected(false);
            setSocket(null);
        };
    }, [user?.id]);

    return (
        <SocketContext.Provider value={{ socket, connected }}>
            {children}
        </SocketContext.Provider>
    );
}

export function useSocket() {
    return useContext(SocketContext);
}
