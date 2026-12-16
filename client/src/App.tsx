import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SocketProvider, useSocket } from "./context/SocketContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import StudentManagementPage from "./pages/StudentManagementPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import NotificationBell from "./components/NotificationBell";
import "./styles/auth.css";
import "./styles/students.css";

function Dashboard() {
    const { user, logout } = useAuth();
    const { connected } = useSocket();

    return (
        <main className="dashboard-container">
            <h1>Student Management Dashboard</h1>
            <div className="dashboard-notifications">
                <NotificationBell />
                <span className={connected ? "socket-online" : "socket-offline"}>
                    {connected ? "Live connection connected" : "Connecting..."}
                </span>
            </div>
            <p>Welcome, {user?.name}!</p>
            <p>Email: {user?.email}</p>
            <p>Role: {user?.role}</p>
            <button onClick={logout}>Logout</button>
            <p><Link to="/students">Go to Student Records</Link></p>
            {user?.role === "admin" && (
                <p><Link to="/admin">Manage Users (Admin)</Link></p>
            )}
        </main>
    );
}

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

            <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/students" element={<StudentManagementPage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                <Route path="/admin" element={<AdminUsersPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <SocketProvider>
                    <AppRoutes />
                </SocketProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

