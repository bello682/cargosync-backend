const { Schema, model } = require("mongoose");

const quoteRequestSchema = new Schema(
	{
		name: { type: String, required: true },
		email: { type: String, required: true, lowercase: true, trim: true },
		phone: { type: String, required: true },
		company: { type: String, default: "" },
		originCity: { type: String, required: true },
		originCountry: { type: String, required: true },
		destinationCity: { type: String, required: true },
		destinationCountry: { type: String, required: true },
		cargoType: { type: String, required: true },
		weightKg: { type: Number, required: true, min: 0 },
		serviceType: {
			type: String,
			enum: ["Standard Ground", "Express Air", "Freight / LTL", "International"],
			default: "Standard Ground",
		},
		message: { type: String, default: "" },
		status: { type: String, enum: ["new", "contacted", "closed"], default: "new" },
	},
	{ timestamps: true }
);

module.exports = model("QuoteRequest", quoteRequestSchema);
