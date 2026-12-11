import { useEffect, useState } from "react";
import { api } from "../services/api";
import UserStatus from "../components/UserStatus";

interface AdminUser {
    _id: string;
    name: string;
    email: string;
    role: "user" | "admin";
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        api.get<{ data: AdminUser[] }>("/admin/users")
            .then(response => {
                if (active) setUsers(response.data.data);
            })
            .catch(err => {
                if (active) {
                    setError(err.response?.data?.message || "Unable to load users.");
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    return (
        <main className="student-page">
            <h1>Admin - User Management</h1>
            <p>Only administrators can access this page.</p>
            <p>Live user presence: online/offline status updates automatically.</p>

            {loading && <p>Loading users...</p>}
            {error && <p className="student-error">{error}</p>}

            {!loading && !error && (
                <div className="student-table-wrap">
                    <table className="student-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Presence Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user._id}>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>{user.role}</td>
                                    <td>
                                        <UserStatus userId={user._id} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {users.length === 0 && <p>No users found.</p>}
                </div>
            )}
        </main>
    );
}
