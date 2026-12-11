const User = require("../models/User");

// Tracks all active browser sessions for each user.
const activeConnections = new Map();

const registerPresenceSocket = (io, socket) => {
    const user = socket.data.user;
    const userId = String(user.id || user._id);

    let connections = activeConnections.get(userId);

    if (!connections) {
        connections = new Set();
        activeConnections.set(userId, connections);
    }

    const wasOffline = connections.size === 0;
    connections.add(socket.id);

    const sendInitialPresence = async () => {
        try {
            if (wasOffline) {
                await User.findByIdAndUpdate(userId, {
                    $set: { isOnline: true }
                });
                
                io.emit("presence:update", {
                    userId,
                    name: user.name,
                    isOnline: true,
                    lastSeen: null
                });
            }

            const users = await User.find({})
                .select("_id name isOnline lastSeen")
                .lean();

            socket.emit("presence:list", users.map(item => ({
                userId: String(item._id),
                name: item.name,
                isOnline: Boolean(item.isOnline),
                lastSeen: item.lastSeen || null
            })));
        } catch (error) {
            console.error("Presence initialization error:", error.message);
        }
    };

    sendInitialPresence();

    socket.on("disconnect", async () => {
        const currentConnections = activeConnections.get(userId);

        if (!currentConnections) return;

        currentConnections.delete(socket.id);

        // Keep the user online while another browser session is connected.
        if (currentConnections.size > 0) return;

        activeConnections.delete(userId);

        try {
            const lastSeen = new Date();

            await User.findByIdAndUpdate(userId, {
                $set: {
                    isOnline: false,
                    lastSeen
                }
            });

            // Recheck in case the same user reconnected during the database update.
            if (activeConnections.has(userId)) {
                await User.findByIdAndUpdate(userId, {
                    $set: { isOnline: true }
                });
                return;
            }

            io.emit("presence:update", {
                userId,
                name: user.name,
                isOnline: false,
                lastSeen
            });

        } catch (error) {
            console.error("Presence disconnect error:", error.message);
        }
    });
};

module.exports = registerPresenceSocket;
