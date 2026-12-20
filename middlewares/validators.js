const HttpError = require("../utils/HttpError");

// Simple required-fields validator factory, avoids pulling in a full validation library.
const requireFields = (fields) => (req, res, next) => {
	const missing = fields.filter((f) => {
		const value = req.body[f];
		return value === undefined || value === null || String(value).trim() === "";
	});
	if (missing.length) {
		return next(new HttpError(`Missing required field(s): ${missing.join(", ")}`, 400));
	}
	next();
};

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "");

module.exports = { requireFields, isValidEmail };
