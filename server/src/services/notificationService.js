const User = require("../models/User");
const Notification = require("../models/Notification");
const { getIO } = require("../sockets/notificationSocket");

const notificationMessages = {
    "student:created": {
        type: "student_created",
        title: "New student added",
        message: name => `${name} was added to the student records.`
    },

    "student:updated": {
        type: "student_updated",
        title: "Student record updated",
        message: name => `${name}'s student record was updated.`
    },

    "student:deleted": {
        type: "student_deleted",
        title: "Student record deleted",
        message: name => `${name} was removed from the student records.`
    }
};

const publishStudentChange = async (event, student, actorId) => {
    try {
        const studentData = student.toObject
            ? student.toObject()
            : student;

        const payload = {
            student: studentData
        };

        const io = getIO();

        // Student records are shared, so all authenticated
        // connected clients receive the update.
        if (io) {
            io.emit(event, payload);
        }

        const config = notificationMessages[event];

        if (!config) return;

        // Do not notify the user who performed the action.
        const recipients = await User.find({
            _id: { $ne: actorId }
        }).select("_id");

        if (!recipients.length) return;

        const studentName = studentData.name || "A student";

        const notificationDocuments = recipients.map(user => ({
            recipient: user._id,
            type: config.type,
            title: config.title,
            message: config.message(studentName),
            studentId: studentData._id.toString(),
            studentName
        }));

        const savedNotifications = await Notification.insertMany(
            notificationDocuments
        );

        if (io) {
            savedNotifications.forEach(notification => {
                io.to(`user:${notification.recipient.toString()}`)
                    .emit("notification:new", notification);
            });
        }
    } catch (error) {
        // The student CRUD operation has already succeeded.
        // Notification failures must not turn it into a failed request.
        console.error("Notification service error:", error.message);
    }
};

module.exports = {
    publishStudentChange
};
