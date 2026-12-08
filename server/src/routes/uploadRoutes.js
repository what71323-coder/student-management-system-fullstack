
const express = require("express");
const router = express.Router();

const upload = require("../middleware/uploadMiddleware");
const authenticate = require("../middleware/authMiddleware");

const {
    uploadStudentImage,
    deleteStudentImage
} = require("../controllers/uploadController");

// Upload or replace student profile image
router.post(
    "/students/:id/image",
    authenticate,
    upload.single("image"),
    uploadStudentImage
);

// Delete student profile image
router.delete(
    "/students/:id/image",
    authenticate,
    deleteStudentImage
);

module.exports = router;
