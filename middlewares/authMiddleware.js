const jwt = require("jsonwebtoken");
const HttpError = require("../utils/HttpError");
const Admin = require("../models/Admin");
const Customer = require("../models/Customer");

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return next(new HttpError("Not authorized. Please log in.", 401));
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.scope !== "admin") {
      return next(new HttpError("Not authorized for this resource.", 403));
    }
    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      return next(
        new HttpError("Not authorized. Account no longer exists.", 401),
      );
    }
    req.admin = admin;
    next();
  } catch (err) {
    next(new HttpError("Not authorized. Invalid or expired token.", 401));
  }
};

const protectCustomer = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return next(new HttpError("Please log in to your account.", 401));
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.scope !== "customer") {
      return next(new HttpError("Not authorized for this resource.", 403));
    }
    const customer = await Customer.findById(decoded.id);
    if (!customer) {
      return next(
        new HttpError("Not authorized. Account no longer exists.", 401),
      );
    }
    req.customer = customer;
    next();
  } catch (err) {
    next(new HttpError("Not authorized. Invalid or expired token.", 401));
  }
};

// Restricts a route to admins whose role is one of `roles`. Must run after `protect`.
const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return next(
        new HttpError(
          "You do not have permission to perform this action.",
          403,
        ),
      );
    }
    next();
  };

module.exports = { protect, protectCustomer, requireRole };
