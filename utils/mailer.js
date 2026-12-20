const nodemailer = require("nodemailer");

let transporter = null;

const isConfigured = () =>
  Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS,
  );

const getTransporter = () => {
  if (!isConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
};

// Best-effort email send. Never throws — a notification failure must not break the API request.
// Returns true if SMTP is configured and a send was attempted, false if it was skipped.
const sendMail = async ({ to, subject, html }) => {
  const t = getTransporter();
  if (!t) {
    console.log(
      `[mailer] SMTP not configured, skipping email to ${to}: "${subject}"`,
    );
    return false;
  }
  try {
    await t.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    });
    return true;
  } catch (err) {
    console.error("[mailer] Failed to send email:", err.message);
    return true; // an attempt was made; the failure is logged above
  }
};

module.exports = { sendMail, isConfigured };
