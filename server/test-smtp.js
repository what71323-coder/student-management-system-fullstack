require("dotenv").config();

const nodemailer = require("nodemailer");

async function testSMTP() {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            throw new Error("EMAIL_USER or EMAIL_PASS missing in .env");
        }

        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST || "smtp.gmail.com",
            port: Number(process.env.EMAIL_PORT || 587),
            secure: process.env.EMAIL_SECURE === "true",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        await transporter.verify();

        console.log("\nSUCCESS: Gmail SMTP connection verified!");
        console.log("Email account:", process.env.EMAIL_USER);
    } catch (error) {
        console.error("\nSMTP TEST FAILED:", error.message);
        process.exitCode = 1;
    }
}

testSMTP();
