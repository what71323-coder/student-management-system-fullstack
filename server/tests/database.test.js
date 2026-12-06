const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

jest.setTimeout(60000);

let mongoServer;

describe("Isolated Test Database", () => {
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

    afterAll(async () => {
        await mongoose.disconnect();

        if (mongoServer) {
            await mongoServer.stop();
        }
    });

    test("should connect to temporary MongoDB", () => {
        expect(mongoose.connection.readyState).toBe(1);
    });
});