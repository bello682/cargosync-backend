const { Router } = require("express");
const { getDashboardStats } = require("../controllers/statsController");
const { protect } = require("../middlewares/authMiddleware");

const router = Router();

router.get("/", protect, getDashboardStats);

module.exports = router;
