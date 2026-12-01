const User = require("../models/User");

const requireAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId).select("role");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found"
            });
        }

        if (user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }

        next();
    } catch (error) {
        next(error);
    }
};

module.exports = requireAdmin;
