const notFound = (req, res, next) => {
	const error = new Error(`Route not found: ${req.originalUrl}`);
	error.statusCode = 404;
	next(error);
};

const errorHandler = (error, req, res, next) => {
	if (res.headersSent) {
		return next(error);
	}
	const statusCode = error.statusCode && error.statusCode >= 400 ? error.statusCode : 500;
	res.status(statusCode).json({
		success: false,
		message: error.message || "Something went wrong on the server.",
	});
};

module.exports = { notFound, errorHandler };
