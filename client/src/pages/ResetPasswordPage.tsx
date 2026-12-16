import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { authService } from "../services/authService";

export default function ResetPasswordPage() {
    const { token = "" } = useParams<{ token: string }>();
    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setMessage("");

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {
            const response = await authService.resetPassword(token, password);
            setMessage(response.message || "Password reset successful.");

            setTimeout(() => navigate("/login"), 1500);
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Password reset failed. Please request a new link."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="auth-container">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h1>Student Management</h1>
                <h2>Reset Password</h2>

                {error && <p className="auth-error">{error}</p>}
                {message && <p className="auth-success">{message}</p>}

                <label htmlFor="new-password">New Password</label>
                <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                    required
                />

                <label htmlFor="confirm-password">Confirm Password</label>
                <input
                    id="confirm-password"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Enter password again"
                    autoComplete="new-password"
                    minLength={8}
                    required
                />

                <label className="password-toggle">
                    <input
                        type="checkbox"
                        checked={showPassword}
                        onChange={e => setShowPassword(e.target.checked)}
                    />
                    Show password
                </label>

                <button type="submit" disabled={submitting || !!message}>
                    {submitting ? "Resetting..." : "Reset Password"}
                </button>

                <p><Link to="/login">Back to Login</Link></p>
            </form>
        </main>
    );
}
