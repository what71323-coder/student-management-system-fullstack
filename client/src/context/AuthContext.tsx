import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { authService } from "../services/authService";
import type { LoginData, RegisterData } from "../services/authService";
import type { User } from "../types/api";

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (data: LoginData) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const handleUnauthorized = () => setUser(null);
        window.addEventListener("auth:unauthorized", handleUnauthorized);

        const token = localStorage.getItem("token");
        if (!token) {
            setLoading(false);
        } else {
            authService.getProfile()
                .then(setUser)
                .catch(() => {
                    authService.logout();
                    setUser(null);
                })
                .finally(() => setLoading(false));
        }

        return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
    }, []);

    const login = async (data: LoginData) => {
        const response = await authService.login(data);
        setUser(response.data);
    };

    const register = async (data: RegisterData) => {
        await authService.register(data);
    };

    const logout = () => {
        authService.logout();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside AuthProvider");
    return context;
}
