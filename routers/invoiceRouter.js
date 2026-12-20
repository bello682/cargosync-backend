const { Router } = require("express");
const {
  listInvoices,
  createInvoice,
  updateInvoiceStatus,
  deleteInvoice,
  downloadInvoicePdf,
} = require("../controllers/invoiceController");
const { protect, requireRole } = require("../middlewares/authMiddleware");

const router = Router();

router.get("/", protect, listInvoices);
router.post("/", protect, requireRole("admin"), createInvoice);
router.patch("/:id/status", protect, updateInvoiceStatus);
router.get("/:id/pdf", protect, downloadInvoicePdf);
router.delete("/:id", protect, requireRole("admin"), deleteInvoice);

module.exports = router;
