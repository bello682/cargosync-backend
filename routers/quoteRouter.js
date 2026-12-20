const { Router } = require("express");
const { createQuote, listQuotes, updateQuoteStatus, deleteQuote, estimateQuote } = require("../controllers/quoteController");
const { protect } = require("../middlewares/authMiddleware");
const { requireFields } = require("../middlewares/validators");

const router = Router();

router.post("/estimate", requireFields(["weightKg", "serviceType"]), estimateQuote);

router.post(
	"/",
	requireFields([
		"name",
		"email",
		"phone",
		"originCity",
		"originCountry",
		"destinationCity",
		"destinationCountry",
		"cargoType",
		"weightKg",
	]),
	createQuote
);

router.get("/", protect, listQuotes);
router.patch("/:id/status", protect, updateQuoteStatus);
router.delete("/:id", protect, deleteQuote);

module.exports = router;
