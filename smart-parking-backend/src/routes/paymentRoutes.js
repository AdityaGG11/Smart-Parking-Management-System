const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");

// Existing
router.post("/pay", paymentController.payReservation);

// ✅ NEW (CRITICAL)
router.get("/:reservation_id", paymentController.getPaymentDetails);

module.exports = router;