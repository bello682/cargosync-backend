require("dotenv").config();
const mongoose = require("mongoose");
const Admin = require("../models/Admin");

const run = async () => {
	await mongoose.connect(process.env.MONGODB_URL);
	const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
	if (!email || !process.env.ADMIN_PASSWORD) {
		console.error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
		process.exit(1);
	}
	const existing = await Admin.findOne({ email });
	if (existing) {
		console.log(`Admin already exists for ${email}, skipping.`);
	} else {
		await Admin.create({
			name: process.env.ADMIN_NAME || "Admin",
			email,
			password: process.env.ADMIN_PASSWORD,
			role: "admin",
		});
		console.log(`Admin account created for ${email}.`);
	}
	await mongoose.disconnect();
	process.exit(0);
};

run().catch((err) => {
	console.error(err);
	process.exit(1);
});
