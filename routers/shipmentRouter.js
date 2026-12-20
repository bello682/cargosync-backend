const { Router } = require("express");
const {
  trackShipment,
  createShipment,
  listShipments,
  getShipmentById,
  updateShipmentStatus,
  deleteShipment,
  downloadWaybill,
  downloadCustomsInvoice,
  assignFleet,
} = require("../controllers/shipmentController");
const { protect } = require("../middlewares/authMiddleware");

const router = Router();

// Public
router.get("/track/:trackingNumber", trackShipment);

// Admin
router.get("/", protect, listShipments);
router.post("/", protect, createShipment);
router.get("/:id", protect, getShipmentById);
router.patch("/:id/status", protect, updateShipmentStatus);
router.patch("/:id/assign-fleet", protect, assignFleet);
router.get("/:id/waybill", protect, downloadWaybill);
router.get("/:id/customs-invoice", protect, downloadCustomsInvoice);
router.delete("/:id", protect, deleteShipment);

module.exports = router;
