import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setMessage("");
        setSubmitting(true);

        try {
            await register({ name, email, password });
            setMessage("Registration successful! Please login.");
            setTimeout(() => navigate("/login"), 1200);
        } catch (err: any) {
            setError(err.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="auth-container">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h1>Student Management</h1>
                <h2>Create Account</h2>
                {error && <p className="auth-error">{error}</p>}
                {message && <p className="auth-success">{message}</p>}

                <label>Full Name</label>
                <input value={name} onChange={e => setName(e.target.value)} required />

                <label>Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />

                <label>Password (minimum 8 characters)</label>
                <input type="password" minLength={8} value={password} onChange={e => setPassword(e.target.value)} required />

                <button type="submit" disabled={submitting}>
                    {submitting ? "Creating account..." : "Register"}
                </button>

                <p>Already registered? <Link to="/login">Login</Link></p>
            </form>
        </main>
    );
}
