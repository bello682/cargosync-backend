const wrapper = (title, bodyHtml) => `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">
	<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;">
		<div style="background:#152f6e;padding:20px 28px;">
			<span style="color:#ffffff;font-size:18px;font-weight:bold;">Cargosync Logistics</span>
		</div>
		<div style="padding:28px;color:#334155;font-size:14px;line-height:1.6;">
			<h2 style="color:#0f172a;margin-top:0;">${title}</h2>
			${bodyHtml}
		</div>
		<div style="padding:16px 28px;background:#f8fafc;color:#94a3b8;font-size:12px;">
			&copy; ${new Date().getFullYear()} Cargosync Logistics. All rights reserved.
		</div>
	</div>
</body>
</html>`;

const quoteConfirmationEmail = (name) =>
  wrapper(
    "We received your quote request",
    `<p>Hi ${name},</p><p>Thanks for requesting a freight quote from Cargosync Logistics. A member of our team will review the details and get back to you within one business day with pricing.</p>`,
  );

const shipmentStatusEmail = (shipment) =>
  wrapper(
    "Your shipment status has been updated",
    `<p>Hi ${shipment.receiver?.name || "there"},</p>
		<p>Your shipment <strong>${shipment.trackingNumber}</strong> is now:</p>
		<p style="font-size:18px;font-weight:bold;color:#152f6e;">${shipment.status}</p>
		${shipment.currentLocation ? `<p>Current location: ${shipment.currentLocation}</p>` : ""}
		<p>You can view full tracking details anytime using your tracking number on our website.</p>`,
  );

const passwordResetEmail = (name, resetUrl) =>
  wrapper(
    "Reset your password",
    `<p>Hi ${name},</p>
		<p>We received a request to reset your Cargosync password. This link expires in 1 hour:</p>
		<p><a href="${resetUrl}" style="color:#2f6fff;font-weight:bold;">${resetUrl}</a></p>
		<p>If you didn't request this, you can safely ignore this email — your password won't change.</p>`,
  );

module.exports = {
  quoteConfirmationEmail,
  shipmentStatusEmail,
  passwordResetEmail,
};
