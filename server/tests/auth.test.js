const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");

jest.setTimeout(60000);

let mongoServer;

beforeAll(async () => {
    process.env.JWT_SECRET = "test-only-secret";
    delete process.env.MONGO_URI;

    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri(), {
        runtimeAdapters: {
            os: require("os")
        }
    });
});

afterEach(async () => {
    const collections = mongoose.connection.collections;

    for (const key in collections) {
        await collections[key].deleteMany({});
    }
});

afterAll(async () => {
    await mongoose.disconnect();

    if (mongoServer) {
        await mongoServer.stop();
    }
});

describe("Authentication API Tests", () => {

    test("Should register a new user", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "test@example.com",
                password: "Test@123"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.email).toBe("test@example.com");
        expect(response.body.data.password).toBeUndefined();
    });

    test("Should reject registration with missing fields", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("Should reject password shorter than 8 characters", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "short@example.com",
                password: "123"
            });

        expect(response.statusCode).toBe(400);
    });

    test("Should reject duplicate email registration", async () => {
        const user = {
            name: "Test User",
            email: "duplicate@example.com",
            password: "Test@123"
        };

        await request(app)
            .post("/api/auth/register")
            .send(user);

        const response = await request(app)
            .post("/api/auth/register")
            .send(user);

        expect(response.statusCode).toBe(409);
    });

    test("Should login with correct credentials", async () => {
        await request(app)
            .post("/api/auth/register")
            .send({
                name: "Login User",
                email: "login@example.com",
                password: "Test@123"
            });

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "login@example.com",
                password: "Test@123"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.token).toBeDefined();
    });

    test("Should reject login with incorrect password", async () => {
        await request(app)
            .post("/api/auth/register")
            .send({
                name: "Login User",
                email: "wrong@example.com",
                password: "Test@123"
            });

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "wrong@example.com",
                password: "Wrong@123"
            });

        expect(response.statusCode).toBe(401);
    });

    test("Should reject login with missing fields", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com"
            });

        expect(response.statusCode).toBe(400);
    });

    test("Should reject access to profile without JWT token", async () => {
        const response = await request(app)
            .get("/api/auth/me");

        expect(response.statusCode).toBe(401);
    });

});