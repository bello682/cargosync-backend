const Shipment = require("../models/Shipment");
const HttpError = require("../utils/HttpError");
const generateTrackingNumber = require("../utils/generateTrackingNumber");
const { sendMail } = require("../utils/mailer");
const { shipmentStatusEmail } = require("../utils/emailTemplates");
const { streamWaybillPdf } = require("../utils/pdf/waybill");
const { streamCustomsInvoicePdf } = require("../utils/pdf/customsInvoice");
const { logAction } = require("../utils/auditLogger");

// Public: track a shipment by tracking number
const trackShipment = async (req, res, next) => {
  try {
    const trackingNumber = (req.params.trackingNumber || "")
      .trim()
      .toUpperCase();
    const shipment = await Shipment.findOne({ trackingNumber });
    if (!shipment) {
      return next(
        new HttpError("No shipment found with that tracking number.", 404),
      );
    }
    res.json({ success: true, shipment });
  } catch (err) {
    next(err);
  }
};

// Admin: create a shipment
const createShipment = async (req, res, next) => {
  try {
    const {
      sender,
      receiver,
      packageDetails,
      serviceType,
      estimatedDelivery,
      currentLocation,
    } = req.body;

    if (!sender || !receiver || !packageDetails) {
      return next(
        new HttpError("sender, receiver and packageDetails are required.", 400),
      );
    }

    let trackingNumber = generateTrackingNumber();
    // extremely unlikely collision guard
    while (await Shipment.findOne({ trackingNumber })) {
      trackingNumber = generateTrackingNumber();
    }

    const shipment = await Shipment.create({
      trackingNumber,
      sender,
      receiver,
      packageDetails,
      serviceType,
      currentLocation: currentLocation || sender.city,
      estimatedDelivery,
      status: "Order Placed",
      history: [
        {
          status: "Order Placed",
          location: sender.city,
          note: "Shipment created.",
        },
      ],
    });

    logAction({
      admin: req.admin,
      action: "create",
      resource: "Shipment",
      resourceId: shipment._id,
      meta: { trackingNumber },
    });

    res.status(201).json({ success: true, shipment });
  } catch (err) {
    next(err);
  }
};

// Admin: list shipments with optional filters + pagination
const listShipments = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { trackingNumber: new RegExp(search, "i") },
        { "sender.name": new RegExp(search, "i") },
        { "receiver.name": new RegExp(search, "i") },
      ];
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

    const [shipments, total] = await Promise.all([
      Shipment.find(query)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Shipment.countDocuments(query),
    ]);

    res.json({
      success: true,
      shipments,
      pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    next(err);
  }
};

const getShipmentById = async (req, res, next) => {
  try {
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return next(new HttpError("Shipment not found.", 404));
    res.json({ success: true, shipment });
  } catch (err) {
    next(err);
  }
};

// Admin: update status, append history entry
const updateShipmentStatus = async (req, res, next) => {
  try {
    const { status, location, note, estimatedDelivery } = req.body;
    if (!status) return next(new HttpError("status is required.", 400));
    if (!Shipment.STATUS_VALUES.includes(status)) {
      return next(
        new HttpError(
          `status must be one of: ${Shipment.STATUS_VALUES.join(", ")}`,
          400,
        ),
      );
    }

    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return next(new HttpError("Shipment not found.", 404));

    shipment.status = status;
    if (location) shipment.currentLocation = location;
    if (estimatedDelivery) shipment.estimatedDelivery = estimatedDelivery;
    shipment.history.push({
      status,
      location: location || shipment.currentLocation,
      note: note || "",
    });

    await shipment.save();

    const notifyEmail = req.body.notifyEmail || shipment.receiver?.email;
    if (notifyEmail) {
      sendMail({
        to: notifyEmail,
        subject: `Shipment ${shipment.trackingNumber}: ${shipment.status}`,
        html: shipmentStatusEmail(shipment),
      });
    }

    logAction({
      admin: req.admin,
      action: "status_change",
      resource: "Shipment",
      resourceId: shipment._id,
      meta: { status },
    });

    res.json({ success: true, shipment });
  } catch (err) {
    next(err);
  }
};

const downloadWaybill = async (req, res, next) => {
  try {
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return next(new HttpError("Shipment not found.", 404));
    await streamWaybillPdf(shipment, res);
  } catch (err) {
    next(err);
  }
};

const downloadCustomsInvoice = async (req, res, next) => {
  try {
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return next(new HttpError("Shipment not found.", 404));
    streamCustomsInvoicePdf(shipment, res);
  } catch (err) {
    next(err);
  }
};

const assignFleet = async (req, res, next) => {
  try {
    const { driverId, vehicleId } = req.body;
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return next(new HttpError("Shipment not found.", 404));
    shipment.assignedDriver = driverId || null;
    shipment.assignedVehicle = vehicleId || null;
    await shipment.save();

    logAction({
      admin: req.admin,
      action: "update",
      resource: "Shipment",
      resourceId: shipment._id,
      meta: { driverId, vehicleId },
    });

    res.json({ success: true, shipment });
  } catch (err) {
    next(err);
  }
};

const deleteShipment = async (req, res, next) => {
  try {
    const shipment = await Shipment.findByIdAndDelete(req.params.id);
    if (!shipment) return next(new HttpError("Shipment not found.", 404));

    logAction({
      admin: req.admin,
      action: "delete",
      resource: "Shipment",
      resourceId: req.params.id,
      meta: { trackingNumber: shipment.trackingNumber },
    });

    res.json({ success: true, message: "Shipment deleted." });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  trackShipment,
  createShipment,
  listShipments,
  getShipmentById,
  updateShipmentStatus,
  deleteShipment,
  downloadWaybill,
  downloadCustomsInvoice,
  assignFleet,
};
