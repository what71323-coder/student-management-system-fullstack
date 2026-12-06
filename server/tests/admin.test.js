const request = require("supertest");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../src/app");
const User = require("../src/models/User");

jest.setTimeout(60000);

let mongoServer;
let userToken;
let adminToken;

beforeAll(async () => {
    process.env.JWT_SECRET = "test-only-secret";
    delete process.env.MONGO_URI;

    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri(), {
        runtimeAdapters: {
            os: require("os")
        }
    });

    await User.init();

    // Create normal user
    const normalUser = await User.create({
        name: "Normal User",
        email: "normal@example.com",
        password: await bcrypt.hash("Test@123", 12),
        role: "user"
    });

    // Create admin user
    const adminUser = await User.create({
        name: "Admin User",
        email: "admin@example.com",
        password: await bcrypt.hash("Test@123", 12),
        role: "admin"
    });

    // Generate JWT tokens
    userToken = jwt.sign(
        { userId: normalUser._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

    adminToken = jwt.sign(
        { userId: adminUser._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
});

afterAll(async () => {
    await mongoose.disconnect();

    if (mongoServer) {
        await mongoServer.stop();
    }
});

describe("Admin Authorization Tests", () => {

    test("Should reject access without JWT token", async () => {
        const response = await request(app)
            .get("/api/admin/users");

        expect(response.statusCode).toBe(401);
    });

    test("Should reject normal user access", async () => {
        const response = await request(app)
            .get("/api/admin/users")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(403);
    });

    test("Should allow admin user access", async () => {
        const response = await request(app)
            .get("/api/admin/users")
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

    test("Should not expose user passwords", async () => {
        const response = await request(app)
            .get("/api/admin/users")
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);

        response.body.data.forEach((user) => {
            expect(user.password).toBeUndefined();
        });
    });

});