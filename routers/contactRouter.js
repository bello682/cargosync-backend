const { Router } = require("express");
const { createMessage, listMessages, updateMessageStatus, deleteMessage } = require("../controllers/contactController");
const { protect } = require("../middlewares/authMiddleware");
const { requireFields } = require("../middlewares/validators");

const router = Router();

router.post("/", requireFields(["name", "email", "subject", "message"]), createMessage);
router.get("/", protect, listMessages);
router.patch("/:id/status", protect, updateMessageStatus);
router.delete("/:id", protect, deleteMessage);

module.exports = router;
