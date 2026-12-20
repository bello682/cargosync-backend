const { Router } = require("express");
const {
  login,
  me,
  forgotPassword,
  resetPassword,
  changePassword,
} = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");

const router = Router();

router.post("/login", login);
router.get("/me", protect, me);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.patch("/change-password", protect, changePassword);

module.exports = router;
