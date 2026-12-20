const { Schema, model } = require("mongoose");

const warehouseSchema = new Schema(
	{
		name: { type: String, required: true },
		city: { type: String, required: true },
		country: { type: String, required: true },
		capacityUnits: { type: Number, required: true, min: 0 },
	},
	{ timestamps: true }
);

module.exports = model("Warehouse", warehouseSchema);
