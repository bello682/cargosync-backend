const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const Admin = require("../models/Admin");
const HttpError = require("../utils/HttpError");
const generateResetToken = require("../utils/generateResetToken");
const { sendMail } = require("../utils/mailer");
const { passwordResetEmail } = require("../utils/emailTemplates");

const signToken = (admin) =>
  jwt.sign(
    { id: admin._id, role: admin.role, scope: "admin" },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    },
  );

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next(new HttpError("Email and password are required.", 400));
    }
    const admin = await Admin.findOne({ email: email.toLowerCase() }).select(
      "+password",
    );
    if (!admin) {
      return next(new HttpError("Invalid email or password.", 401));
    }
    const match = await admin.comparePassword(password);
    if (!match) {
      return next(new HttpError("Invalid email or password.", 401));
    }
    const token = signToken(admin);
    res.json({
      success: true,
      token,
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

const me = async (req, res) => {
  res.json({
    success: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
    },
  });
};

// Always responds the same way whether or not the email exists, so an attacker can't use this
// endpoint to discover which admin accounts are registered.
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return next(new HttpError("Email is required.", 400));

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (admin) {
      const { rawToken, hashedToken } = generateResetToken();
      admin.resetPasswordToken = hashedToken;
      admin.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour
      await admin.save();

      const resetUrl = `${process.env.CLIENT_URL || "http://localhost:4123"}/admin/reset-password/${rawToken}`;
      const attempted = await sendMail({
        to: admin.email,
        subject: "Reset your Cargosync admin password",
        html: passwordResetEmail(admin.name, resetUrl),
      });
      if (!attempted) {
        console.log(
          `[authController] SMTP not configured — admin reset link: ${resetUrl}`,
        );
      }
    }

    res.json({
      success: true,
      message:
        "If an account exists for that email, a password reset link has been sent.",
    });
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    if (!password || password.length < 8) {
      return next(
        new HttpError("Password must be at least 8 characters.", 400),
      );
    }
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const admin = await Admin.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!admin) {
      return next(
        new HttpError("This reset link is invalid or has expired.", 400),
      );
    }
    admin.password = password;
    admin.resetPasswordToken = undefined;
    admin.resetPasswordExpires = undefined;
    await admin.save();
    res.json({
      success: true,
      message: "Password updated. You can now sign in.",
    });
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return next(
        new HttpError("currentPassword and newPassword are required.", 400),
      );
    }
    if (newPassword.length < 8) {
      return next(
        new HttpError("New password must be at least 8 characters.", 400),
      );
    }
    const admin = await Admin.findById(req.admin._id).select("+password");
    const match = await admin.comparePassword(currentPassword);
    if (!match)
      return next(new HttpError("Current password is incorrect.", 401));
    admin.password = newPassword;
    await admin.save();
    res.json({ success: true, message: "Password changed successfully." });
  } catch (err) {
    next(err);
  }
};

module.exports = { login, me, forgotPassword, resetPassword, changePassword };
