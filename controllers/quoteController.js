const QuoteRequest = require("../models/QuoteRequest");
const HttpError = require("../utils/HttpError");
const { sendMail } = require("../utils/mailer");
const { quoteConfirmationEmail } = require("../utils/emailTemplates");

// Base rates per kg and a flat surcharge for international service — a simple, transparent
// estimator. Replace with real carrier-rate lookups when you wire in a rating provider.
const RATE_PER_KG = {
	"Standard Ground": 1.2,
	"Express Air": 3.5,
	"Freight / LTL": 0.8,
	International: 2.6,
};
const BASE_FEE = {
	"Standard Ground": 15,
	"Express Air": 35,
	"Freight / LTL": 60,
	International: 50,
};

const estimateQuote = async (req, res, next) => {
	try {
		const { weightKg, serviceType, originCountry, destinationCountry } = req.body;
		const weight = Number(weightKg);
		if (!weight || weight <= 0) {
			return next(new HttpError("A valid weightKg is required.", 400));
		}
		const service = RATE_PER_KG[serviceType] ? serviceType : "Standard Ground";
		const international =
			originCountry && destinationCountry &&
			originCountry.trim().toLowerCase() !== destinationCountry.trim().toLowerCase();

		let estimate = BASE_FEE[service] + weight * RATE_PER_KG[service];
		if (international && service !== "International") {
			estimate *= 1.35; // cross-border surcharge when not already booked as International
		}

		res.json({
			success: true,
			estimate: {
				serviceType: service,
				currency: "USD",
				low: Math.round(estimate * 0.9 * 100) / 100,
				high: Math.round(estimate * 1.15 * 100) / 100,
				note: "This is an instant, non-binding estimate. Final pricing is confirmed by our team.",
			},
		});
	} catch (err) {
		next(err);
	}
};

const createQuote = async (req, res, next) => {
	try {
		const quote = await QuoteRequest.create(req.body);
		sendMail({
			to: quote.email,
			subject: "We received your Cargosync quote request",
			html: quoteConfirmationEmail(quote.name),
		});
		res.status(201).json({ success: true, quote });
	} catch (err) {
		next(err);
	}
};

const listQuotes = async (req, res, next) => {
	try {
		const { status, page = 1, limit = 20 } = req.query;
		const query = {};
		if (status) query.status = status;
		const pageNum = Math.max(parseInt(page, 10) || 1, 1);
		const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

		const [quotes, total] = await Promise.all([
			QuoteRequest.find(query)
				.sort({ createdAt: -1 })
				.skip((pageNum - 1) * limitNum)
				.limit(limitNum),
			QuoteRequest.countDocuments(query),
		]);

		res.json({
			success: true,
			quotes,
			pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) },
		});
	} catch (err) {
		next(err);
	}
};

const updateQuoteStatus = async (req, res, next) => {
	try {
		const { status } = req.body;
		const quote = await QuoteRequest.findByIdAndUpdate(req.params.id, { status }, { new: true });
		if (!quote) return next(new HttpError("Quote request not found.", 404));
		res.json({ success: true, quote });
	} catch (err) {
		next(err);
	}
};

const deleteQuote = async (req, res, next) => {
	try {
		const quote = await QuoteRequest.findByIdAndDelete(req.params.id);
		if (!quote) return next(new HttpError("Quote request not found.", 404));
		res.json({ success: true, message: "Quote request deleted." });
	} catch (err) {
		next(err);
	}
};

module.exports = { createQuote, listQuotes, updateQuoteStatus, deleteQuote, estimateQuote };
