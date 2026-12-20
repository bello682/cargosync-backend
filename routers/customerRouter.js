const { Router } = require("express");
const rateLimit = require("express-rate-limit");
const {
  register,
  login,
  me,
  myShipments,
  requestShipment,
  myInvoices,
  downloadMyInvoicePdf,
  forgotPassword,
  resetPassword,
  changePassword,
} = require("../controllers/customerController");
const { protectCustomer } = require("../middlewares/authMiddleware");

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Please try again later.",
  },
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password/:token", authLimiter, resetPassword);

router.get("/me", protectCustomer, me);
router.patch("/change-password", protectCustomer, changePassword);
router.get("/shipments", protectCustomer, myShipments);
router.post("/shipments", protectCustomer, requestShipment);
router.get("/invoices", protectCustomer, myInvoices);
router.get("/invoices/:id/pdf", protectCustomer, downloadMyInvoicePdf);

module.exports = router;
