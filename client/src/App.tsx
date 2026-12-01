import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import StudentManagementPage from "./pages/StudentManagementPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import "./styles/auth.css";
import "./styles/students.css";

function Dashboard() {
    const { user, logout } = useAuth();

    return (
        <main className="dashboard-container">
            <h1>Student Management Dashboard</h1>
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
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}
