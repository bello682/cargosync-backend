const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const Customer = require("../models/Customer");
const Shipment = require("../models/Shipment");
const Invoice = require("../models/Invoice");
const HttpError = require("../utils/HttpError");
const generateTrackingNumber = require("../utils/generateTrackingNumber");
const generateResetToken = require("../utils/generateResetToken");
const { sendMail } = require("../utils/mailer");
const { passwordResetEmail } = require("../utils/emailTemplates");
const { streamInvoicePdf } = require("../utils/pdf/invoice");

const signToken = (customer) =>
  jwt.sign({ id: customer._id, scope: "customer" }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "30d",
  });

const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, company } = req.body;
    if (!name || !email || !password) {
      return next(new HttpError("name, email and password are required.", 400));
    }
    if (password.length < 8) {
      return next(
        new HttpError("Password must be at least 8 characters.", 400),
      );
    }
    const existing = await Customer.findOne({ email: email.toLowerCase() });
    if (existing) {
      return next(
        new HttpError("An account with that email already exists.", 409),
      );
    }
    const customer = await Customer.create({
      name,
      email,
      password,
      phone,
      company,
    });
    const token = signToken(customer);
    res.status(201).json({
      success: true,
      token,
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
      },
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next(new HttpError("Email and password are required.", 400));
    }
    const customer = await Customer.findOne({
      email: email.toLowerCase(),
    }).select("+password");
    if (!customer || !(await customer.comparePassword(password))) {
      return next(new HttpError("Invalid email or password.", 401));
    }
    const token = signToken(customer);
    res.json({
      success: true,
      token,
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
      },
    });
  } catch (err) {
    next(err);
  }
};

const me = async (req, res) => {
  const c = req.customer;
  res.json({
    success: true,
    customer: {
      id: c._id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      company: c.company,
    },
  });
};

// Customer self-service: list my shipments (linked by customer ref, or matching email as sender/receiver)
const myShipments = async (req, res, next) => {
  try {
    const shipments = await Shipment.find({
      $or: [
        { customer: req.customer._id },
        { "sender.email": req.customer.email },
        { "receiver.email": req.customer.email },
      ],
    }).sort({ createdAt: -1 });
    res.json({ success: true, shipments });
  } catch (err) {
    next(err);
  }
};

// Customer self-service: book a shipment request (always starts at "Order Placed")
const requestShipment = async (req, res, next) => {
  try {
    const { sender, receiver, packageDetails, serviceType } = req.body;
    if (!sender || !receiver || !packageDetails) {
      return next(
        new HttpError("sender, receiver and packageDetails are required.", 400),
      );
    }

    let trackingNumber = generateTrackingNumber();
    while (await Shipment.findOne({ trackingNumber })) {
      trackingNumber = generateTrackingNumber();
    }

    const shipment = await Shipment.create({
      trackingNumber,
      sender,
      receiver,
      packageDetails,
      serviceType,
      currentLocation: sender.city,
      status: "Order Placed",
      customer: req.customer._id,
      bookedBySelf: true,
      history: [
        {
          status: "Order Placed",
          location: sender.city,
          note: "Booked online by customer.",
        },
      ],
    });

    res.status(201).json({ success: true, shipment });
  } catch (err) {
    next(err);
  }
};

// Customer self-service: view invoices billed to my email address
const myInvoices = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({
      "billTo.email": req.customer.email,
    }).sort({ createdAt: -1 });
    res.json({ success: true, invoices });
  } catch (err) {
    next(err);
  }
};

// Customer self-service: download one of my own invoices as a PDF.
// Scoped to billTo.email so a customer can never fetch someone else's invoice by guessing an id.
const downloadMyInvoicePdf = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      "billTo.email": req.customer.email,
    });
    if (!invoice) return next(new HttpError("Invoice not found.", 404));
    streamInvoicePdf(invoice, res);
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return next(new HttpError("Email is required.", 400));

    const customer = await Customer.findOne({ email: email.toLowerCase() });
    if (customer) {
      const { rawToken, hashedToken } = generateResetToken();
      customer.resetPasswordToken = hashedToken;
      customer.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
      await customer.save();

      const resetUrl = `${process.env.CLIENT_URL || "http://localhost:4123"}/account/reset-password/${rawToken}`;
      const attempted = await sendMail({
        to: customer.email,
        subject: "Reset your Cargosync password",
        html: passwordResetEmail(customer.name, resetUrl),
      });
      if (!attempted) {
        console.log(
          `[customerController] SMTP not configured — customer reset link: ${resetUrl}`,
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
    const customer = await Customer.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!customer) {
      return next(
        new HttpError("This reset link is invalid or has expired.", 400),
      );
    }
    customer.password = password;
    customer.resetPasswordToken = undefined;
    customer.resetPasswordExpires = undefined;
    await customer.save();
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
    const customer = await Customer.findById(req.customer._id).select(
      "+password",
    );
    const match = await customer.comparePassword(currentPassword);
    if (!match)
      return next(new HttpError("Current password is incorrect.", 401));
    customer.password = newPassword;
    await customer.save();
    res.json({ success: true, message: "Password changed successfully." });
  } catch (err) {
    next(err);
  }
};

module.exports = {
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
};
