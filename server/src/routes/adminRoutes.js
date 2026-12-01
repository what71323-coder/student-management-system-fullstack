
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const authenticate = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/adminMiddleware");

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only management operations
 */

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     tags: [Admin]
 *     summary: Get all registered users
 *     description: Only authenticated admin users can access this endpoint.
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *       401:
 *         description: Unauthorized - JWT token required
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get("/users", authenticate, requireAdmin, async (req, res, next) => {
    try {
        const users = await User.find()
            .select("name email role createdAt updatedAt")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
