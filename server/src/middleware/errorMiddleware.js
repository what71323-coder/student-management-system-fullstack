
const errorMiddleware = (err, req, res, next) => {
    console.error(err);

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || "Internal server error";

    if (err.name === "MulterError") {
        if (err.code === "LIMIT_FILE_SIZE") {
            statusCode = 413;
            message = "Image size must not exceed 5 MB.";
        } else {
            statusCode = 400;
            message = "Invalid file upload.";
        }
    } else if (err.code === 11000) {
        statusCode = 409;
        message = "A record with this value already exists";
    } else if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map(item => item.message)
            .join(", ");
    } else if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid ID or value";
    }

    if (statusCode >= 500) {
        message = "Internal server error";
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorMiddleware;
