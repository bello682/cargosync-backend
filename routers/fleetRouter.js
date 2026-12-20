const { Router } = require("express");
const {
  listVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  listDrivers,
  createDriver,
  updateDriver,
  deleteDriver,
} = require("../controllers/fleetController");
const { protect, requireRole } = require("../middlewares/authMiddleware");

const router = Router();

router.get("/vehicles", protect, listVehicles);
router.post("/vehicles", protect, requireRole("admin"), createVehicle);
router.patch("/vehicles/:id", protect, updateVehicle);
router.delete("/vehicles/:id", protect, requireRole("admin"), deleteVehicle);

router.get("/drivers", protect, listDrivers);
router.post("/drivers", protect, requireRole("admin"), createDriver);
router.patch("/drivers/:id", protect, updateDriver);
router.delete("/drivers/:id", protect, requireRole("admin"), deleteDriver);

module.exports = router;
