const PDFDocument = require("pdfkit");

// A commercial invoice / customs declaration for international shipments — the document
// customs authorities require to clear cross-border cargo. Separate from the billing invoice.
const streamCustomsInvoicePdf = (shipment, res) => {
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=customs-invoice-${shipment.trackingNumber}.pdf`,
  );
  doc.pipe(res);

  doc
    .fontSize(18)
    .fillColor("#152f6e")
    .text("Cargosync Logistics", { align: "left" });
  doc
    .fontSize(11)
    .fillColor("#64748b")
    .text("Commercial Invoice / Customs Declaration");
  doc.moveDown();
  doc.strokeColor("#e2e8f0").moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown();

  doc
    .fontSize(10)
    .fillColor("#0f172a")
    .text(`Tracking Number: ${shipment.trackingNumber}`);
  doc.fillColor("#64748b").text(`Date: ${new Date().toLocaleDateString()}`);
  doc.text(`Service: ${shipment.serviceType}`);
  doc.moveDown();

  const col = (label, party) => {
    doc.fontSize(10).fillColor("#152f6e").text(label);
    doc.fontSize(10).fillColor("#0f172a").text(party.name);
    doc.fillColor("#475569").text(party.address);
    doc.text(
      `${party.city}${party.state ? ", " + party.state : ""} ${party.zipcode || ""}`,
    );
    doc.text(party.country);
    doc.text(party.phone);
    doc.moveDown();
  };

  col("EXPORTER (SHIPPER)", shipment.sender);
  col("CONSIGNEE (RECEIVER)", shipment.receiver);

  doc.fontSize(10).fillColor("#152f6e").text("GOODS DECLARATION");
  const tableTop = doc.y + 6;
  doc.fontSize(9).fillColor("#64748b");
  doc.text("Description", 50, tableTop, { width: 220 });
  doc.text("Qty", 270, tableTop, { width: 50 });
  doc.text("Weight (kg)", 320, tableTop, { width: 80 });
  doc.text("Declared Value", 410, tableTop, { width: 120, align: "right" });
  doc
    .moveTo(50, tableTop + 14)
    .lineTo(545, tableTop + 14)
    .strokeColor("#e2e8f0")
    .stroke();

  const y = tableTop + 22;
  doc.fontSize(10).fillColor("#334155");
  doc.text(shipment.packageDetails.description, 50, y, { width: 220 });
  doc.text(String(shipment.packageDetails.quantity), 270, y, { width: 50 });
  doc.text(String(shipment.packageDetails.weightKg), 320, y, { width: 80 });
  doc.text(
    `$${Number(shipment.packageDetails.declaredValue || 0).toFixed(2)} USD`,
    410,
    y,
    { width: 120, align: "right" },
  );

  doc.moveDown(3);
  doc
    .fontSize(9)
    .fillColor("#94a3b8")
    .text(
      "I/we certify that the information on this invoice is true and correct to the best of my/our knowledge.",
    );
  doc.moveDown(2);
  doc.text("Authorized signature: ______________________________");

  doc.end();
};

module.exports = { streamCustomsInvoicePdf };
