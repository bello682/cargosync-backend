const { Schema, model } = require("mongoose");

const warehouseItemSchema = new Schema(
	{
		warehouse: { type: Schema.Types.ObjectId, ref: "Warehouse", required: true },
		sku: { type: String, required: true },
		description: { type: String, required: true },
		quantity: { type: Number, required: true, min: 0, default: 0 },
		relatedShipment: { type: Schema.Types.ObjectId, ref: "Shipment", default: null },
	},
	{ timestamps: true }
);

module.exports = model("WarehouseItem", warehouseItemSchema);
