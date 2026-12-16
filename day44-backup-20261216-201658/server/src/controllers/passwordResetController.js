const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const PasswordResetToken = require("../models/PasswordResetToken");

const GENERIC_MESSAGE =
    "If an account exists with this email, a password reset link has been sent.";

const forgotPassword = async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address."
        });
    }

    try {
        const user = await User.findOne({ email });

        // Same response for registered and unregistered email addresses.
        if (!user) {
            return res.status(200).json({
                success: true,
                message: GENERIC_MESSAGE
            });
        }

        const rawToken = crypto.randomBytes(32).toString("hex");
        const tokenHash = crypto
            .createHash("sha256")
            .update(rawToken)
            .digest("hex");

        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

        await PasswordResetToken.deleteMany({ email });

        await PasswordResetToken.create({
            email,
            tokenHash,
            expiresAt
        });

        const frontendUrl = (
            process.env.FRONTEND_URL ||
            process.env.CLIENT_URL ||
            "http://localhost:5173"
        ).split(",")[0].trim().replace(/\/$/, "");

        const resetLink = `${frontendUrl}/reset-password/${rawToken}`;

        try {
            if (!process.env.EMAIL_HOST ||
                !process.env.EMAIL_USER ||
                !process.env.EMAIL_PASS) {
                throw new Error("Email SMTP environment variables are missing.");
            }

            const transporter = nodemailer.createTransport({
                host: process.env.EMAIL_HOST,
                port: Number(process.env.EMAIL_PORT || 587),
                secure: process.env.EMAIL_SECURE === "true",
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });

            await transporter.sendMail({
                from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
                to: user.email,
                subject: "Student Management - Password Reset",
                text: `You requested a password reset.

Open this link to reset your password:
${resetLink}

This link expires in 15 minutes. If you did not request this, ignore this email.`,
                html: `
                    <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto">
                        <h2>Password Reset Request</h2>
                        <p>We received a request to reset your password.</p>
                        <p>
                            <a href="${resetLink}"
                               style="background:#2563eb;color:white;padding:12px 20px;
                               text-decoration:none;border-radius:6px;display:inline-block">
                                Reset Password
                            </a>
                        </p>
                        <p>This link expires in 15 minutes.</p>
                        <p>If you did not request this, you can ignore this email.</p>
                    </div>
                `
            });
        } catch (mailError) {
            await PasswordResetToken.deleteMany({ email });
            console.error("Password reset email failed:", mailError.message);
        }

        return res.status(200).json({
            success: true,
            message: GENERIC_MESSAGE
        });
    } catch (error) {
        console.error("Forgot password error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to process your request right now."
        });
    }
};

const resetPassword = async (req, res) => {
    const rawToken = String(req.params.token || "");
    const newPassword = String(req.body.newPassword || "");

    if (newPassword.length < 8) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters long."
        });
    }

    try {
        const tokenHash = crypto
            .createHash("sha256")
            .update(rawToken)
            .digest("hex");

        const resetRecord = await PasswordResetToken.findOne({
            tokenHash,
            expiresAt: { $gt: new Date() }
        });

        if (!resetRecord) {
            return res.status(400).json({
                success: false,
                message: "Reset link is invalid or has expired. Please request a new link."
            });
        }

        const user = await User.findOne({
            email: resetRecord.email
        }).select("+password");

        if (!user) {
            await PasswordResetToken.deleteOne({ _id: resetRecord._id });

            return res.status(400).json({
                success: false,
                message: "This reset link is no longer valid."
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);
        await user.save();

        // One-time token: delete after successful password change.
        await PasswordResetToken.deleteOne({ _id: resetRecord._id });

        return res.status(200).json({
            success: true,
            message: "Password reset successful. Please login with your new password."
        });
    } catch (error) {
        console.error("Reset password error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to reset password right now."
        });
    }
};

module.exports = { forgotPassword, resetPassword };
