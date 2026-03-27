const express = require("express");
const router = express.Router();
const reservationController = require("../controllers/reservationController");

router.post("/reserve", reservationController.createReservation);
router.delete("/:reservation_id", reservationController.cancelReservation);
router.get("/", reservationController.getAllReservations);

module.exports = router;