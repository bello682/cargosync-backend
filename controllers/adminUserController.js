const Admin = require("../models/Admin");
const HttpError = require("../utils/HttpError");
const { logAction } = require("../utils/auditLogger");

const listAdmins = async (req, res, next) => {
  try {
    const admins = await Admin.find().sort({ createdAt: -1 });
    res.json({ success: true, admins });
  } catch (err) {
    next(err);
  }
};

const createAdmin = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return next(new HttpError("name, email and password are required.", 400));
    }
    if (password.length < 8) {
      return next(
        new HttpError("Password must be at least 8 characters.", 400),
      );
    }
    const existing = await Admin.findOne({ email: email.toLowerCase() });
    if (existing)
      return next(
        new HttpError("An account with that email already exists.", 409),
      );

    const admin = await Admin.create({
      name,
      email,
      password,
      role: role === "admin" ? "admin" : "staff",
    });

    logAction({
      admin: req.admin,
      action: "create",
      resource: "Admin",
      resourceId: admin._id,
      meta: { createdEmail: admin.email, role: admin.role },
    });

    res.status(201).json({
      success: true,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

const updateAdminRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!["admin", "staff"].includes(role)) {
      return next(new HttpError("role must be 'admin' or 'staff'.", 400));
    }
    if (req.params.id === String(req.admin._id) && role !== "admin") {
      return next(new HttpError("You cannot demote your own account.", 400));
    }
    const admin = await Admin.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true },
    );
    if (!admin) return next(new HttpError("Account not found.", 404));

    logAction({
      admin: req.admin,
      action: "update",
      resource: "Admin",
      resourceId: admin._id,
      meta: { newRole: role },
    });

    res.json({ success: true, admin });
  } catch (err) {
    next(err);
  }
};

const deleteAdmin = async (req, res, next) => {
  try {
    if (req.params.id === String(req.admin._id)) {
      return next(new HttpError("You cannot delete your own account.", 400));
    }
    const admin = await Admin.findByIdAndDelete(req.params.id);
    if (!admin) return next(new HttpError("Account not found.", 404));

    logAction({
      admin: req.admin,
      action: "delete",
      resource: "Admin",
      resourceId: req.params.id,
    });

    res.json({ success: true, message: "Account removed." });
  } catch (err) {
    next(err);
  }
};

module.exports = { listAdmins, createAdmin, updateAdminRole, deleteAdmin };
