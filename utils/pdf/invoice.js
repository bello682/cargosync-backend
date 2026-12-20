const PDFDocument = require("pdfkit");

const streamInvoicePdf = (invoice, res) => {
	const doc = new PDFDocument({ size: "A4", margin: 50 });
	res.setHeader("Content-Type", "application/pdf");
	res.setHeader("Content-Disposition", `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`);
	doc.pipe(res);

	doc.fontSize(20).fillColor("#152f6e").text("Cargosync Logistics", { align: "left" });
	doc.fontSize(10).fillColor("#64748b").text("4820 Harbor Freight Way, Austin, TX 78701");
	doc.text("support@cargosync.com · +1 (800) 555-0199");
	doc.moveDown(1.5);

	doc.fontSize(16).fillColor("#0f172a").text(`Invoice ${invoice.invoiceNumber}`);
	doc.fontSize(10).fillColor("#64748b").text(`Issued: ${new Date(invoice.issuedDate).toLocaleDateString()}`);
	doc.text(`Due: ${new Date(invoice.dueDate).toLocaleDateString()}`);
	doc.text(`Status: ${invoice.status.toUpperCase()}`);
	doc.moveDown();

	doc.fontSize(11).fillColor("#152f6e").text("Bill To");
	doc.fontSize(10).fillColor("#0f172a").text(invoice.billTo.name);
	doc.fillColor("#475569").text(invoice.billTo.email);
	if (invoice.billTo.address) doc.text(invoice.billTo.address);
	doc.moveDown();

	const tableTop = doc.y;
	doc.fontSize(10).fillColor("#152f6e");
	doc.text("Description", 50, tableTop, { width: 350 });
	doc.text("Amount", 420, tableTop, { width: 100, align: "right" });
	doc.moveTo(50, tableTop + 16).lineTo(520, tableTop + 16).strokeColor("#e2e8f0").stroke();

	let y = tableTop + 24;
	let total = 0;
	invoice.lineItems.forEach((item) => {
		doc.fontSize(10).fillColor("#334155");
		doc.text(item.description, 50, y, { width: 350 });
		doc.text(`${invoice.currency} ${item.amount.toFixed(2)}`, 420, y, { width: 100, align: "right" });
		total += item.amount;
		y += 20;
	});

	doc.moveTo(50, y + 4).lineTo(520, y + 4).strokeColor("#e2e8f0").stroke();
	doc.fontSize(12).fillColor("#0f172a").text("Total", 50, y + 14, { width: 350, align: "right" });
	doc.text(`${invoice.currency} ${total.toFixed(2)}`, 420, y + 14, { width: 100, align: "right" });

	doc.end();
};

module.exports = { streamInvoicePdf };
