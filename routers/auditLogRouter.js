const { Router } = require("express");
const { listAuditLogs } = require("../controllers/auditLogController");
const { protect, requireRole } = require("../middlewares/authMiddleware");

const router = Router();

router.get("/", protect, requireRole("admin"), listAuditLogs);

module.exports = router;
