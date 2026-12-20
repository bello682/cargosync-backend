const { v4: uuid } = require("uuid");

// Produces something like CS-7F3A9K2P1Q
function generateTrackingNumber() {
	const raw = uuid().replace(/-/g, "").toUpperCase().slice(0, 10);
	return `CS-${raw}`;
}

module.exports = generateTrackingNumber;
