const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/authMiddleware");

const {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent,
    searchStudents,
    getStudentCount
} = require("../controllers/studentController");

// All student endpoints require a valid JWT.
router.use(authenticate);

// Specific routes before /:id
router.get("/search", searchStudents);
router.get("/count", getStudentCount);

// CRUD routes
router.get("/", getAllStudents);
router.get("/:id", getStudentById);
router.post("/", createStudent);
router.put("/:id", updateStudent);
router.delete("/:id", deleteStudent);

module.exports = router;
