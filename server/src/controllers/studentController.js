
const mongoose = require("mongoose");
const Student = require("../models/Student");
const { publishStudentChange } = require("../services/notificationService");

// Success response
const successResponse = (res, statusCode, message, data) => {
    return res.status(statusCode).json({
        success: true,
        message,
        data
    });
};

// Error response
const errorResponse = (res, statusCode, message) => {
    return res.status(statusCode).json({
        success: false,
        message
    });
};

// Forward errors to Express 5 centralized error middleware
const handleError = (res, error) => {
    throw error;
};

// Validate student data
const validateStudent = (body) => {
    const { name, email, course, enrollmentYear } = body;

    if (
        typeof name !== "string" || !name.trim() ||
        typeof email !== "string" || !email.trim() ||
        typeof course !== "string" || !course.trim() ||
        enrollmentYear === undefined ||
        enrollmentYear === null ||
        String(enrollmentYear).trim() === ""
    ) {
        return "All fields are required";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
        return "Please enter a valid email address";
    }

    const year = Number(enrollmentYear);

    if (!Number.isInteger(year) || year < 1900 || year > 2100) {
        return "Please enter a valid enrollment year";
    }

    return null;
};

// Validate MongoDB ObjectId
const validateId = (id) => mongoose.isValidObjectId(id);

// GET all students with search, filters, sorting and pagination
const getAllStudents = async (req, res) => {
    try {
        const {
            search,
            course,
            enrollmentYear,
            sortBy = "name",
            order = "asc",
            page = "1",
            limit = "10"
        } = req.query;

        // Validate pagination
        const currentPage = Number(page);
        const pageSize = Number(limit);

        if (!/^\d+$/.test(String(page)) || !Number.isInteger(currentPage) || currentPage < 1) {
            return errorResponse(res, 400, "Page must be a positive integer");
        }

        if (!/^\d+$/.test(String(limit)) || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
            return errorResponse(res, 400, "Limit must be between 1 and 100");
        }

        // Validate sorting
        const allowedSortFields = ["name", "email", "course", "enrollmentYear"];

        if (!allowedSortFields.includes(sortBy)) {
            return errorResponse(res, 400, "Unsupported sort field");
        }

        if (!["asc", "desc"].includes(String(order).toLowerCase())) {
            return errorResponse(res, 400, "Order must be asc or desc");
        }

        // Build MongoDB filter
        const filter = {};

        const escapeRegex = (value) =>
            value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        if (search !== undefined) {
            if (typeof search !== "string") {
                return errorResponse(res, 400, "Search must be a text value");
            }

            const keyword = search.trim();

            if (keyword) {
                const safeSearch = escapeRegex(keyword);

                filter.$or = [
                    { name: { $regex: safeSearch, $options: "i" } },
                    { email: { $regex: safeSearch, $options: "i" } },
                    { course: { $regex: safeSearch, $options: "i" } }
                ];
            }
        }

        if (course !== undefined) {
            if (typeof course !== "string" || !course.trim()) {
                return errorResponse(res, 400, "Course filter must be a non-empty text value");
            }

            filter.course = {
                $regex: `^${escapeRegex(course.trim())}$`,
                $options: "i"
            };
        }

        if (enrollmentYear !== undefined) {
            const year = Number(enrollmentYear);

            if (
                !/^\d+$/.test(String(enrollmentYear)) ||
                !Number.isInteger(year) ||
                year < 1900 ||
                year > 2100
            ) {
                return errorResponse(res, 400, "Enrollment year must be between 1900 and 2100");
            }

            filter.enrollmentYear = year;
        }

        // MongoDB sorting and pagination
        const sort = {
            [sortBy]: String(order).toLowerCase() === "asc" ? 1 : -1
        };

        const skip = (currentPage - 1) * pageSize;

        const [students, totalRecords] = await Promise.all([
            Student.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(pageSize),
            Student.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(totalRecords / pageSize);

        return res.status(200).json({
            success: true,
            message: "Students retrieved successfully",
            data: students,
            pagination: {
                currentPage,
                totalPages,
                totalRecords,
                pageSize
            }
        });
    } catch (error) {
        return handleError(res, error);
    }
};

// GET student by ID
const getStudentById = async (req, res) => {
    try {
        const id = req.params.id;

        if (!validateId(id)) {
            return errorResponse(res, 400, "Invalid student ID");
        }

        const student = await Student.findById(id);

        if (!student) {
            return errorResponse(res, 404, "Student not found");
        }

        return successResponse(res, 200, "Student found", student);
    } catch (error) {
        return handleError(res, error);
    }
};

// POST create student
const createStudent = async (req, res) => {
    try {
        const validationError = validateStudent(req.body);

        if (validationError) {
            return errorResponse(res, 400, validationError);
        }

        const student = await Student.create({
            name: req.body.name.trim(),
            email: req.body.email.trim(),
            course: req.body.course.trim(),
            enrollmentYear: Number(req.body.enrollmentYear)
        });

        await publishStudentChange("student:created", student, req.userId);

        return successResponse(
            res,
            201,
            "Student created successfully",
            student
        );
    } catch (error) {
        return handleError(res, error);
    }
};

// PUT update student
const updateStudent = async (req, res) => {
    try {
        const id = req.params.id;

        if (!validateId(id)) {
            return errorResponse(res, 400, "Invalid student ID");
        }

        const validationError = validateStudent(req.body);

        if (validationError) {
            return errorResponse(res, 400, validationError);
        }

        const student = await Student.findByIdAndUpdate(
            id,
            {
                name: req.body.name.trim(),
                email: req.body.email.trim(),
                course: req.body.course.trim(),
                enrollmentYear: Number(req.body.enrollmentYear)
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!student) {
            return errorResponse(res, 404, "Student not found");
        }

        await publishStudentChange("student:updated", student, req.userId);

        return successResponse(
            res,
            200,
            "Student updated successfully",
            student
        );
    } catch (error) {
        return handleError(res, error);
    }
};

// DELETE student
const deleteStudent = async (req, res) => {
    try {
        const id = req.params.id;

        if (!validateId(id)) {
            return errorResponse(res, 400, "Invalid student ID");
        }

        const student = await Student.findByIdAndDelete(id);

        if (!student) {
            return errorResponse(res, 404, "Student not found");
        }

        await publishStudentChange("student:deleted", student, req.userId);

        return successResponse(
            res,
            200,
            "Student deleted successfully",
            student
        );
    } catch (error) {
        return handleError(res, error);
    }
};

// SEARCH students by name or course
const searchStudents = async (req, res) => {
    try {
        const query = (req.query.q || "").trim();

        if (!query) {
            return errorResponse(
                res,
                400,
                "Search query is required. Use ?q=value"
            );
        }

        const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const students = await Student.find({
            $or: [
                { name: { $regex: safeQuery, $options: "i" } },
                { course: { $regex: safeQuery, $options: "i" } }
            ]
        });

        return successResponse(
            res,
            200,
            "Search completed successfully",
            students
        );
    } catch (error) {
        return handleError(res, error);
    }
};

// GET total student count
const getStudentCount = async (req, res) => {
    try {
        const totalStudents = await Student.countDocuments();

        return successResponse(
            res,
            200,
            "Student count retrieved successfully",
            { totalStudents }
        );
    } catch (error) {
        return handleError(res, error);
    }
};

module.exports = {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent,
    searchStudents,
    getStudentCount
};



