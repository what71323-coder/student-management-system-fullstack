import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            await login({ email, password });
            navigate("/dashboard");
        } catch (err: any) {
            setError(err.response?.data?.message || "Login failed. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="auth-container">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h1>Student Management</h1>
                <h2>Login</h2>
                {error && <p className="auth-error">{error}</p>}

                <label>Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />

                <label>Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />

                <p><Link to="/forgot-password">Forgot Password?</Link></p>
                <button type="submit" disabled={submitting}>
                    {submitting ? "Logging in..." : "Login"}
                </button>

                <p>Don't have an account? <Link to="/register">Register</Link></p>
            </form>
        </main>
    );
}

