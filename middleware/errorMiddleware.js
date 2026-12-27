export function notFound(req, res, next) {
    const error = new Error(`Route not found: ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
}

export function errorHandler(error, req, res, next) {
    console.error(error);

    let statusCode = error.statusCode || 500;
    let message = error.message || "Internal server error";

    if (error.code === "23505") {
        statusCode = 409;
        message = "This record already exists";
    } else if (error.code === "23503") {
        statusCode = 400;
        message = "Related record was not found";
    } else if (error.code === "23502" || error.code === "23514") {
        statusCode = 400;
        message = "Invalid data provided";
    }

    if (statusCode === 500) {
        message = "Internal server error";
    }

    res.status(statusCode).json({
        success: false,
        message
    });
}
