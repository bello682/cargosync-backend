const { Schema, model } = require("mongoose");

const contactMessageSchema = new Schema(
	{
		name: { type: String, required: true },
		email: { type: String, required: true, lowercase: true, trim: true },
		subject: { type: String, required: true },
		message: { type: String, required: true },
		department: {
			type: String,
			enum: ["general", "careers", "support", "sales"],
			default: "general",
		},
		status: { type: String, enum: ["new", "read", "resolved"], default: "new" },
	},
	{ timestamps: true }
);

module.exports = model("ContactMessage", contactMessageSchema);
