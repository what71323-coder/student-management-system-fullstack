const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const PasswordResetToken = require("../models/PasswordResetToken");
const { sendPasswordResetEmail } = require("../services/emailService");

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

        await PasswordResetToken.deleteMany({ email });

        await PasswordResetToken.create({
            email,
            tokenHash,
            expiresAt: new Date(Date.now() + 15 * 60 * 1000)
        });

        const frontendUrl = (
            process.env.FRONTEND_URL ||
            process.env.CLIENT_URL ||
            "http://localhost:5173"
        ).split(",")[0].trim().replace(/\/$/, "");

        const resetLink = `${frontendUrl}/reset-password/${rawToken}`;

        try {
            await sendPasswordResetEmail({
                to: user.email,
                resetLink
            });
        } catch (mailError) {
            await PasswordResetToken.deleteMany({ email });
            console.error("Password reset email failed:", mailError.message);
        }

        // Keep the same response for registered and unregistered emails.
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
    const newPassword = req.body.newPassword;

    if (typeof newPassword !== "string" || newPassword.length < 8) {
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
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        await user.save();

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
