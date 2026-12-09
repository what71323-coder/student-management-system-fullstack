const jwt = require("jsonwebtoken");
const User = require("../models/User");

const socketAuth = async (socket, next) => {
    try {
        const token = socket.handshake.auth?.token;

        if (!token || !process.env.JWT_SECRET) {
            return next(new Error("Authentication required"));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded.userId) {
            return next(new Error("Invalid authentication token"));
        }

        const user = await User.findById(decoded.userId).select("_id name email role");

        if (!user) {
            return next(new Error("User not found"));
        }

        socket.data.user = {
            id: user._id.toString(),
            name: user.name,
            role: user.role
        };

        next();
    } catch (error) {
        next(new Error("Invalid or expired token"));
    }
};

module.exports = socketAuth;
