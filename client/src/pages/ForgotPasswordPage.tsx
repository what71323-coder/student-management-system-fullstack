import { useState } from "react";
import { Link } from "react-router-dom";
import { authService } from "../services/authService";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMessage("");
        setError("");
        setSubmitting(true);

        try {
            const response = await authService.forgotPassword(email);
            setMessage(response.message || "Please check your email.");
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Unable to send reset link. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="auth-container">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h1>Student Management</h1>
                <h2>Forgot Password</h2>
                <p>Enter your registered email address to request a reset link.</p>

                {error && <p className="auth-error">{error}</p>}
                {message && <p className="auth-success">{message}</p>}

                <label htmlFor="forgot-email">Email</label>
                <input
                    id="forgot-email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                />

                <button type="submit" disabled={submitting}>
                    {submitting ? "Sending..." : "Send Reset Link"}
                </button>

                <p><Link to="/login">Back to Login</Link></p>
            </form>
        </main>
    );
}
