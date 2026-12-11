const { Server } = require("socket.io");
const socketAuth = require("../middleware/socketAuth");
const registerPresenceSocket = require("./presenceSocket");

let io;

const getAllowedOrigins = () => {
    return (process.env.CLIENT_URL || "http://localhost:5173")
        .split(",")
        .map(origin => origin.trim())
        .filter(Boolean);
};

const initializeSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: getAllowedOrigins(),
            methods: ["GET", "POST"]
        }
    });

    io.use(socketAuth);

    io.on("connection", (socket) => {
        const user = socket.data.user;

        socket.join(`user:${user.id}`);

        console.log(`Socket connected: ${user.name} (${user.id})`);

        socket.emit("socket:ready", {
            success: true,
            userId: user.id,
            message: "Socket connected successfully"
        });

        // Day 43: Online/offline presence tracking
        registerPresenceSocket(io, socket);

        socket.on("disconnect", (reason) => {
            console.log(`Socket disconnected: ${user.id} - ${reason}`);
        });
    });

    return io;
};

const getIO = () => io;

module.exports = {
    initializeSocket,
    getIO
};
