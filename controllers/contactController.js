const ContactMessage = require("../models/ContactMessage");
const HttpError = require("../utils/HttpError");

const createMessage = async (req, res, next) => {
	try {
		const message = await ContactMessage.create(req.body);
		res.status(201).json({ success: true, message });
	} catch (err) {
		next(err);
	}
};

const listMessages = async (req, res, next) => {
	try {
		const { status, page = 1, limit = 20 } = req.query;
		const query = {};
		if (status) query.status = status;
		const pageNum = Math.max(parseInt(page, 10) || 1, 1);
		const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

		const [messages, total] = await Promise.all([
			ContactMessage.find(query)
				.sort({ createdAt: -1 })
				.skip((pageNum - 1) * limitNum)
				.limit(limitNum),
			ContactMessage.countDocuments(query),
		]);

		res.json({
			success: true,
			messages,
			pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) },
		});
	} catch (err) {
		next(err);
	}
};

const updateMessageStatus = async (req, res, next) => {
	try {
		const { status } = req.body;
		const message = await ContactMessage.findByIdAndUpdate(req.params.id, { status }, { new: true });
		if (!message) return next(new HttpError("Message not found.", 404));
		res.json({ success: true, message });
	} catch (err) {
		next(err);
	}
};

const deleteMessage = async (req, res, next) => {
	try {
		const message = await ContactMessage.findByIdAndDelete(req.params.id);
		if (!message) return next(new HttpError("Message not found.", 404));
		res.json({ success: true, message: "Message deleted." });
	} catch (err) {
		next(err);
	}
};

module.exports = { createMessage, listMessages, updateMessageStatus, deleteMessage };
