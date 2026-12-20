const { Schema, model } = require("mongoose");

const lineItemSchema = new Schema(
	{
		description: { type: String, required: true },
		amount: { type: Number, required: true, min: 0 },
	},
	{ _id: false }
);

const invoiceSchema = new Schema(
	{
		invoiceNumber: { type: String, required: true, unique: true },
		shipment: { type: Schema.Types.ObjectId, ref: "Shipment", default: null },
		billTo: {
			name: { type: String, required: true },
			email: { type: String, required: true },
			address: { type: String, default: "" },
		},
		lineItems: { type: [lineItemSchema], required: true },
		currency: { type: String, default: "USD" },
		status: { type: String, enum: ["unpaid", "paid", "overdue", "cancelled"], default: "unpaid" },
		issuedDate: { type: Date, default: Date.now },
		dueDate: { type: Date, required: true },
	},
	{ timestamps: true }
);

invoiceSchema.virtual("total").get(function () {
	return this.lineItems.reduce((sum, item) => sum + item.amount, 0);
});
invoiceSchema.set("toJSON", { virtuals: true });

module.exports = model("Invoice", invoiceSchema);
