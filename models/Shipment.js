const { Schema, model } = require("mongoose");

const partySchema = new Schema(
	{
		name: { type: String, required: true },
		email: { type: String, default: "", lowercase: true, trim: true },
		phone: { type: String, required: true },
		address: { type: String, required: true },
		city: { type: String, required: true },
		state: { type: String, default: "" },
		country: { type: String, required: true },
		zipcode: { type: String, default: "" },
	},
	{ _id: false }
);

const historyEntrySchema = new Schema(
	{
		status: { type: String, required: true },
		location: { type: String, default: "" },
		note: { type: String, default: "" },
		timestamp: { type: Date, default: Date.now },
	},
	{ _id: false }
);

const STATUS_VALUES = [
	"Order Placed",
	"Picked Up",
	"In Transit",
	"Arrived at Facility",
	"Out for Delivery",
	"Delivered",
	"Delayed",
	"Exception",
];

const shipmentSchema = new Schema(
	{
		trackingNumber: { type: String, required: true, unique: true, index: true },
		sender: { type: partySchema, required: true },
		receiver: { type: partySchema, required: true },
		packageDetails: {
			description: { type: String, required: true },
			weightKg: { type: Number, required: true, min: 0 },
			dimensionsCm: { type: String, default: "" },
			declaredValue: { type: Number, default: 0 },
			quantity: { type: Number, default: 1, min: 1 },
		},
		serviceType: {
			type: String,
			enum: ["Standard Ground", "Express Air", "Freight / LTL", "International"],
			default: "Standard Ground",
		},
		status: { type: String, enum: STATUS_VALUES, default: "Order Placed" },
		currentLocation: { type: String, default: "" },
		estimatedDelivery: { type: Date },
		history: { type: [historyEntrySchema], default: [] },
		customer: { type: Schema.Types.ObjectId, ref: "Customer", default: null },
		bookedBySelf: { type: Boolean, default: false },
		assignedDriver: { type: Schema.Types.ObjectId, ref: "Driver", default: null },
		assignedVehicle: { type: Schema.Types.ObjectId, ref: "Vehicle", default: null },
	},
	{ timestamps: true }
);

shipmentSchema.statics.STATUS_VALUES = STATUS_VALUES;

module.exports = model("Shipment", shipmentSchema);
