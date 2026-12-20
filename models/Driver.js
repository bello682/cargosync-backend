const { Schema, model } = require("mongoose");

const driverSchema = new Schema(
	{
		name: { type: String, required: true },
		email: { type: String, required: true, lowercase: true, trim: true },
		phone: { type: String, required: true },
		licenseNumber: { type: String, required: true },
		status: { type: String, enum: ["Available", "On Route", "Off Duty"], default: "Available" },
		assignedVehicle: { type: Schema.Types.ObjectId, ref: "Vehicle", default: null },
	},
	{ timestamps: true }
);

module.exports = model("Driver", driverSchema);
