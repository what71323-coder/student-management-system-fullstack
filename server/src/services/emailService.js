const nodemailer = require("nodemailer");

const sendPasswordResetEmail = async ({ to, resetLink }) => {
    if (
        !process.env.EMAIL_HOST ||
        !process.env.EMAIL_USER ||
        !process.env.EMAIL_PASS
    ) {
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

    return transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to,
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
                <p>If you did not request this, ignore this email.</p>
            </div>
        `
    });
};

module.exports = { sendPasswordResetEmail };
