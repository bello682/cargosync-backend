const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");

// Streams a waybill/shipping-label PDF for the given shipment directly to `res`.
const streamWaybillPdf = async (shipment, res) => {
	const doc = new PDFDocument({ size: "A5", margin: 36 });
	res.setHeader("Content-Type", "application/pdf");
	res.setHeader("Content-Disposition", `attachment; filename=waybill-${shipment.trackingNumber}.pdf`);
	doc.pipe(res);

	doc.fontSize(18).fillColor("#152f6e").text("Cargosync Logistics", { align: "left" });
	doc.fontSize(10).fillColor("#64748b").text("Shipping Waybill / Label");
	doc.moveDown(0.5);
	doc.strokeColor("#e2e8f0").moveTo(doc.x, doc.y).lineTo(doc.page.width - 36, doc.y).stroke();
	doc.moveDown();

	doc.fontSize(12).fillColor("#0f172a").text(`Tracking Number: ${shipment.trackingNumber}`, { continued: false });
	doc.fontSize(10).fillColor("#64748b").text(`Service: ${shipment.serviceType}`);
	doc.text(`Status: ${shipment.status}`);
	doc.moveDown();

	const col = (label, party) => {
		doc.fontSize(10).fillColor("#152f6e").text(label);
		doc.fontSize(10).fillColor("#0f172a").text(party.name);
		doc.fillColor("#475569").text(party.address);
		doc.text(`${party.city}${party.state ? ", " + party.state : ""} ${party.zipcode || ""}`);
		doc.text(party.country);
		doc.text(party.phone);
		doc.moveDown();
	};

	col("FROM", shipment.sender);
	col("TO", shipment.receiver);

	doc.fontSize(10).fillColor("#152f6e").text("PACKAGE");
	doc.fontSize(10).fillColor("#475569").text(shipment.packageDetails.description);
	doc.text(
		`Weight: ${shipment.packageDetails.weightKg} kg   Qty: ${shipment.packageDetails.quantity}${
			shipment.packageDetails.dimensionsCm ? "   Dimensions: " + shipment.packageDetails.dimensionsCm + " cm" : ""
		}`
	);
	doc.moveDown();

	const qrDataUrl = await QRCode.toDataURL(
		`Cargosync tracking: ${shipment.trackingNumber}`
	);
	const qrImage = Buffer.from(qrDataUrl.split(",")[1], "base64");
	doc.image(qrImage, doc.page.width - 150, doc.page.height - 190, { width: 100 });

	doc.end();
};

module.exports = { streamWaybillPdf };
