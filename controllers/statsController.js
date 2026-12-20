const Shipment = require("../models/Shipment");
const QuoteRequest = require("../models/QuoteRequest");
const ContactMessage = require("../models/ContactMessage");
const Invoice = require("../models/Invoice");

const getDashboardStats = async (req, res, next) => {
	try {
		const [
			totalShipments,
			inTransit,
			delivered,
			delayedOrException,
			newQuotes,
			newMessages,
			unpaidInvoices,
			statusBreakdownRaw,
			quoteTrendRaw,
		] = await Promise.all([
			Shipment.countDocuments(),
			Shipment.countDocuments({ status: { $in: ["In Transit", "Out for Delivery", "Arrived at Facility", "Picked Up"] } }),
			Shipment.countDocuments({ status: "Delivered" }),
			Shipment.countDocuments({ status: { $in: ["Delayed", "Exception"] } }),
			QuoteRequest.countDocuments({ status: "new" }),
			ContactMessage.countDocuments({ status: "new" }),
			Invoice.countDocuments({ status: { $in: ["unpaid", "overdue"] } }),
			Shipment.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
			QuoteRequest.aggregate([
				{
					$group: {
						_id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
						count: { $sum: 1 },
					},
				},
				{ $sort: { _id: 1 } },
				{ $limit: 12 },
			]),
		]);

		res.json({
			success: true,
			stats: {
				totalShipments,
				inTransit,
				delivered,
				delayedOrException,
				newQuotes,
				newMessages,
				unpaidInvoices,
				shipmentsByStatus: statusBreakdownRaw.map((s) => ({ status: s._id, count: s.count })),
				quotesByMonth: quoteTrendRaw.map((q) => ({ month: q._id, count: q.count })),
			},
		});
	} catch (err) {
		next(err);
	}
};

module.exports = { getDashboardStats };
