const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const { connect } = require("mongoose");
require("dotenv").config();

const authRouter = require("./routers/authRouter");
const customerRouter = require("./routers/customerRouter");
const shipmentRouter = require("./routers/shipmentRouter");
const quoteRouter = require("./routers/quoteRouter");
const contactRouter = require("./routers/contactRouter");
const fleetRouter = require("./routers/fleetRouter");
const warehouseRouter = require("./routers/warehouseRouter");
const invoiceRouter = require("./routers/invoiceRouter");
const adminUserRouter = require("./routers/adminUserRouter");
const auditLogRouter = require("./routers/auditLogRouter");
const statsRouter = require("./routers/statsRouter");
const { notFound, errorHandler } = require("./middlewares/errorMiddlewares");

const app = express();

app.set("trust proxy", 1);
app.use(helmet());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.CLIENT_URL_DEV,
  "http://localhost:4123",
].filter(Boolean);

app.use(
  cors({
    credentials: true,
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  }),
);

// Rate limit public write / auth endpoints against abuse and brute force.
const publicWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

app.get("/health", (req, res) => res.json({ success: true, status: "ok" }));

app.use("/api/auth", authLimiter, authRouter);
app.use("/api/customers", customerRouter);
app.use("/api/shipments", shipmentRouter);
app.use("/api/quotes", publicWriteLimiter, quoteRouter);
app.use("/api/contact", publicWriteLimiter, contactRouter);
app.use("/api/fleet", fleetRouter);
app.use("/api/warehouses", warehouseRouter);
app.use("/api/invoices", invoiceRouter);
app.use("/api/admin-users", adminUserRouter);
app.use("/api/audit-logs", auditLogRouter);
app.use("/api/stats", statsRouter);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await connect(process.env.MONGODB_URL);
    console.log("MongoDB connected.");
    app.listen(PORT, () =>
      console.log(`Cargosync API running on port ${PORT}`),
    );
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
};

start();
