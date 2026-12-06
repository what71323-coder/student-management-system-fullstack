const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");

jest.setTimeout(60000);

let mongoServer;
let token;
let studentId;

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

    // Register test user
    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Student Tester",
            email: "studenttester@example.com",
            password: "Test@123"
        });

    // Login test user
    const loginResponse = await request(app)
        .post("/api/auth/login")
        .send({
            email: "studenttester@example.com",
            password: "Test@123"
        });

    token = loginResponse.body.token;
});

afterAll(async () => {
    await mongoose.disconnect();

    if (mongoServer) {
        await mongoServer.stop();
    }
});

describe("Student CRUD API Tests", () => {

    test("Should reject access without JWT token", async () => {
        const response = await request(app)
            .get("/api/students");

        expect(response.statusCode).toBe(401);
    });

    test("Should create a new student", async () => {
        const response = await request(app)
            .post("/api/students")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Rahul Sharma",
                email: "rahul@example.com",
                course: "BCA",
                enrollmentYear: 2026
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);

        studentId =
            response.body.data?._id ||
            response.body.data?.id;
        
        expect(studentId).toBeDefined();
    });

    test("Should reject student with missing fields", async () => {
        const response = await request(app)
            .post("/api/students")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Rahul Sharma"
            });

        expect(response.statusCode).toBe(400);
    });

    test("Should get all students", async () => {
        const response = await request(app)
            .get("/api/students")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

    test("Should get a student by ID", async () => {
        const response = await request(app)
            .get(`/api/students/${studentId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

    test("Should reject invalid student ID", async () => {
        const response = await request(app)
            .get("/api/students/invalid-id")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(400);
    });

    test("Should update student details", async () => {
        const response = await request(app)
            .put(`/api/students/${studentId}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Rahul Updated",
                email: "rahul@example.com",
                course: "MCA",
                enrollmentYear: 2026
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

    test("Should delete a student", async () => {
        const response = await request(app)
            .delete(`/api/students/${studentId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

});