const Invoice = require("../models/Invoice");
const HttpError = require("../utils/HttpError");
const generateInvoiceNumber = require("../utils/generateInvoiceNumber");
const { streamInvoicePdf } = require("../utils/pdf/invoice");
const { logAction } = require("../utils/auditLogger");

const listInvoices = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;
    const invoices = await Invoice.find(query).sort({ createdAt: -1 });
    res.json({ success: true, invoices });
  } catch (err) {
    next(err);
  }
};

const createInvoice = async (req, res, next) => {
  try {
    const { shipment, billTo, lineItems, currency, dueDate } = req.body;
    if (!billTo || !lineItems?.length || !dueDate) {
      return next(
        new HttpError("billTo, lineItems and dueDate are required.", 400),
      );
    }
    let invoiceNumber = generateInvoiceNumber();
    while (await Invoice.findOne({ invoiceNumber })) {
      invoiceNumber = generateInvoiceNumber();
    }
    const invoice = await Invoice.create({
      invoiceNumber,
      shipment: shipment || null,
      billTo,
      lineItems,
      currency: currency || "USD",
      dueDate,
    });

    logAction({
      admin: req.admin,
      action: "create",
      resource: "Invoice",
      resourceId: invoice._id,
      meta: { invoiceNumber },
    });

    res.status(201).json({ success: true, invoice });
  } catch (err) {
    next(err);
  }
};

const updateInvoiceStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );
    if (!invoice) return next(new HttpError("Invoice not found.", 404));
    res.json({ success: true, invoice });
  } catch (err) {
    next(err);
  }
};

const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!invoice) return next(new HttpError("Invoice not found.", 404));

    logAction({
      admin: req.admin,
      action: "delete",
      resource: "Invoice",
      resourceId: req.params.id,
      meta: { invoiceNumber: invoice.invoiceNumber },
    });

    res.json({ success: true, message: "Invoice deleted." });
  } catch (err) {
    next(err);
  }
};

const downloadInvoicePdf = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return next(new HttpError("Invoice not found.", 404));
    streamInvoicePdf(invoice, res);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listInvoices,
  createInvoice,
  updateInvoiceStatus,
  deleteInvoice,
  downloadInvoicePdf,
};
