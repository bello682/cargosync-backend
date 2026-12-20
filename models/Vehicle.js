const { Schema, model } = require("mongoose");

const vehicleSchema = new Schema(
	{
		plateNumber: { type: String, required: true, unique: true },
		type: { type: String, enum: ["Van", "Box Truck", "Semi Truck", "Trailer"], required: true },
		capacityKg: { type: Number, required: true, min: 0 },
		status: { type: String, enum: ["Active", "Maintenance", "Out of Service"], default: "Active" },
		currentDriver: { type: Schema.Types.ObjectId, ref: "Driver", default: null },
	},
	{ timestamps: true }
);

module.exports = model("Vehicle", vehicleSchema);
