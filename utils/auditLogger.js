const AuditLog = require("../models/AuditLog");

// Best-effort audit logging — must never break the request that triggered it.
const logAction = async ({ admin, action, resource, resourceId, meta }) => {
  try {
    await AuditLog.create({
      admin: admin?._id || null,
      adminName: admin?.name || "",
      action,
      resource,
      resourceId: resourceId ? String(resourceId) : "",
      meta: meta || {},
    });
  } catch (err) {
    console.error("[auditLogger] Failed to write audit log:", err.message);
  }
};

module.exports = { logAction };
