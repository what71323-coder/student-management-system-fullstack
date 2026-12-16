const request = require("supertest");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const os = require("os");

process.env.JWT_SECRET = "test-only-secret";
process.env.FRONTEND_URL = "http://localhost:5173";

jest.mock("../src/services/emailService", () => ({
    sendPasswordResetEmail: jest.fn().mockResolvedValue({
        messageId: "test-message"
    })
}));

const { sendPasswordResetEmail } = require("../src/services/emailService");
const app = require("../src/app");
const User = require("../src/models/User");
const PasswordResetToken = require("../src/models/PasswordResetToken");

jest.setTimeout(60000);

const TEST_DATABASE =
    "mongodb://127.0.0.1:27017/student_management_password_reset_test";

describe("Forgot Password and Reset Password API", () => {
    let oldLoginToken;
    let resetToken;

    beforeAll(async () => {
        await mongoose.connect(TEST_DATABASE, {
            runtimeAdapters: { os: require("os") },
            serverSelectionTimeoutMS: 10000
        });

        await mongoose.connection.dropDatabase();

        await User.init();
        await PasswordResetToken.init();

        await User.create({
            name: "Reset Test User",
            email: "reset@example.com",
            password: await bcrypt.hash("OldPass@123", 12)
        });

        const loginResponse = await request(app)
            .post("/api/auth/login")
            .send({
                email: "reset@example.com",
                password: "OldPass@123"
            });

        expect(loginResponse.statusCode).toBe(200);
        oldLoginToken = loginResponse.body.token;
    });

    afterAll(async () => {
        if (mongoose.connection.readyState === 1) {
            await mongoose.connection.dropDatabase();
            await mongoose.disconnect();
        }
    });

    test("Should return generic response for unknown email", async () => {
        const response = await request(app)
            .post("/api/auth/forgot-password")
            .send({ email: "unknown@example.com" });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toContain("If an account exists");
        expect(sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    test("Should send reset email for registered email", async () => {
        const response = await request(app)
            .post("/api/auth/forgot-password")
            .send({ email: "reset@example.com" });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(sendPasswordResetEmail).toHaveBeenCalledTimes(1);

        const emailArguments = sendPasswordResetEmail.mock.calls[0][0];

        expect(emailArguments.to).toBe("reset@example.com");
        expect(emailArguments.resetLink).toContain("/reset-password/");

        resetToken = new URL(emailArguments.resetLink).pathname.split("/").pop();
        expect(resetToken).toBeTruthy();
    });

    test("Should reject password shorter than 8 characters", async () => {
        const response = await request(app)
            .post(`/api/auth/reset-password/${resetToken}`)
            .send({ newPassword: "123" });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("Should reset password and invalidate old sessions", async () => {
        const response = await request(app)
            .post(`/api/auth/reset-password/${resetToken}`)
            .send({ newPassword: "NewPass@123" });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        const oldSessionResponse = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${oldLoginToken}`);

        expect(oldSessionResponse.statusCode).toBe(401);
    });

    test("Should allow login with new password", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "reset@example.com",
                password: "NewPass@123"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.token).toBeDefined();
    });

    test("Should reject reuse of an already used reset token", async () => {
        const response = await request(app)
            .post(`/api/auth/reset-password/${resetToken}`)
            .send({ newPassword: "AnotherPass@123" });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("Should reject an invalid reset token", async () => {
        const response = await request(app)
            .post("/api/auth/reset-password/invalid-token")
            .send({ newPassword: "AnotherPass@123" });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });
});


