const { Router } = require("express");
const {
  listAdmins,
  createAdmin,
  updateAdminRole,
  deleteAdmin,
} = require("../controllers/adminUserController");
const { protect, requireRole } = require("../middlewares/authMiddleware");

const router = Router();

// Managing staff/admin accounts is restricted to the "admin" role.
router.use(protect, requireRole("admin"));

router.get("/", listAdmins);
router.post("/", createAdmin);
router.patch("/:id/role", updateAdminRole);
router.delete("/:id", deleteAdmin);

module.exports = router;
