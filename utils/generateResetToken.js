const crypto = require("crypto");

// Returns a raw token to email to the user, and its SHA-256 hash to store in the DB —
// so a stolen database never reveals usable reset tokens.
const generateResetToken = () => {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");
  return { rawToken, hashedToken };
};

module.exports = generateResetToken;
