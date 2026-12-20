const { Schema, model } = require("mongoose");

const auditLogSchema = new Schema(
  {
    admin: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    adminName: { type: String, default: "" },
    action: { type: String, required: true }, // e.g. "create", "update", "delete", "status_change"
    resource: { type: String, required: true }, // e.g. "Shipment", "Invoice", "Vehicle"
    resourceId: { type: String, default: "" },
    meta: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

module.exports = model("AuditLog", auditLogSchema);
