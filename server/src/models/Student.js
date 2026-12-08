
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Student name is required"],
            trim: true
        },

        email: {
            type: String,
            required: [true, "Student email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email"]
        },

        course: {
            type: String,
            required: [true, "Course is required"],
            trim: true
        },

        enrollmentYear: {
            type: Number,
            required: [true, "Enrollment year is required"],
            min: [1900, "Enrollment year cannot be before 1900"],
            max: [2100, "Enrollment year cannot be after 2100"],
            validate: {
                validator: Number.isInteger,
                message: "Enrollment year must be a whole number"
            }
        },

        // Student Profile Image
        profileImage: {
            type: String,
            default: ""
        },

        // Cloudinary Public ID
        profileImagePublicId: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const Student = mongoose.model("Student", studentSchema);

module.exports = Student;
