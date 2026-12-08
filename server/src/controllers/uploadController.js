
const cloudinary = require("../config/cloudinary");
const Student = require("../models/Student");

// Verify actual image file signature, not only browser MIME type.
const getImageType = (buffer) => {
    if (
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
    ) {
        return "image/jpeg";
    }

    if (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
            Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
        )
    ) {
        return "image/png";
    }

    if (
        buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
    ) {
        return "image/webp";
    }

    return null;
};

// Upload or replace a student's profile image
const uploadStudentImage = async (req, res, next) => {
    let uploadedPublicId = null;

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image."
            });
        }

        const detectedType = getImageType(req.file.buffer);

        if (!detectedType || detectedType !== req.file.mimetype) {
            return res.status(400).json({
                success: false,
                message: "Invalid image file. Upload a valid JPG, PNG or WEBP image."
            });
        }

        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        // Upload image to Cloudinary
        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "student-management/student-profiles",
                    resource_type: "image"
                },
                (error, uploadedResult) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(uploadedResult);
                    }
                }
            );

            stream.end(req.file.buffer);
        });

        uploadedPublicId = result.public_id;

        const oldPublicId = student.profileImagePublicId;

        // Save new image information in MongoDB
        student.profileImage = result.secure_url;
        student.profileImagePublicId = result.public_id;

        await student.save();

        // Delete old image only after the new image is saved
        if (oldPublicId) {
            try {
                await cloudinary.uploader.destroy(oldPublicId);
            } catch (deleteError) {
                console.error("Old image deletion failed:", deleteError);
            }
        }

        return res.status(200).json({
            success: true,
            message: "Student profile image uploaded successfully.",
            image: {
                url: student.profileImage,
                publicId: student.profileImagePublicId
            }
        });

    } catch (error) {
        // Remove newly uploaded image if database save fails
        if (uploadedPublicId) {
            try {
                await cloudinary.uploader.destroy(uploadedPublicId);
            } catch (cleanupError) {
                console.error("Image cleanup failed:", cleanupError);
            }
        }

        next(error);
    }
};

// Delete a student's profile image
const deleteStudentImage = async (req, res, next) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        if (!student.profileImagePublicId) {
            return res.status(404).json({
                success: false,
                message: "No profile image found."
            });
        }

        const publicId = student.profileImagePublicId;

        // Clear database fields first
        student.profileImage = "";
        student.profileImagePublicId = "";

        await student.save();

        // Then delete the Cloudinary image
        try {
            await cloudinary.uploader.destroy(publicId);
        } catch (deleteError) {
            console.error("Cloudinary image deletion failed:", deleteError);
        }

        return res.status(200).json({
            success: true,
            message: "Student profile image deleted successfully."
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    uploadStudentImage,
    deleteStudentImage
};
