const db = require("../config/db");

const PRICE_MAP = {
  two_wheeler: 100,
  four_wheeler: 200,
  heavy: 550,
};

// ================= PAY RESERVATION =================
exports.payReservation = async (req, res) => {
  const { reservation_id } = req.body;
  const connection = await db.getConnection();

  try {
    if (!reservation_id) {
      return res.status(400).json({ error: "reservation_id is required" });
    }

    await connection.beginTransaction();

    // 🔴 Lock reservation
    const [reservationRows] = await connection.query(
      "SELECT * FROM Reservation WHERE id = ? FOR UPDATE",
      [reservation_id]
    );

    if (reservationRows.length === 0) {
      throw new Error("Reservation not found");
    }

    const reservation = reservationRows[0];

    // ================= 🔴 EXPIRY VALIDATION (CRITICAL FIX) =================
    const now = new Date();
    const startDate = new Date(reservation.start_date);

    const hoursDiff = (startDate - now) / (1000 * 60 * 60);

    if (hoursDiff < 48) {
      throw new Error("Reservation expired. Cannot proceed with payment.");
    }

    // ================= PRICE CALCULATION =================
    const vehicleType = reservation.vehicle_type || "four_wheeler";
    const basePrice = PRICE_MAP[vehicleType];
    const totalDays = reservation.total_days || 1;

    const amount = basePrice * totalDays;

    // 🔴 Prevent duplicate payment
    const [existingPayment] = await connection.query(
      "SELECT * FROM Payment WHERE reservation_id = ? FOR UPDATE",
      [reservation_id]
    );

    if (existingPayment.length > 0) {
      throw new Error("Payment already exists");
    }

    const transaction_id =
      "TXN_" + Date.now() + "_" + Math.floor(Math.random() * 1000);

    await connection.query(
      "INSERT INTO Payment (reservation_id, amount, status, transaction_id) VALUES (?, ?, ?, ?)",
      [reservation_id, amount, "paid", transaction_id]
    );

    await connection.commit();

    res.status(200).json({
      success: true,
      message: "Payment successful",
      transaction_id,
      amount,
    });
  } catch (error) {
    await connection.rollback();
    res.status(400).json({ error: error.message });
  } finally {
    connection.release();
  }
};

// ================= GET PAYMENT DETAILS =================
exports.getPaymentDetails = async (req, res) => {
  const { reservation_id } = req.params;

  try {
    // 🔍 Get reservation
    const [reservationRows] = await db.query(
      "SELECT vehicle_type, total_days FROM Reservation WHERE id = ?",
      [reservation_id]
    );

    if (reservationRows.length === 0) {
      return res.status(404).json({ error: "Reservation not found" });
    }

    const reservation = reservationRows[0];

    const vehicleType = reservation.vehicle_type || "four_wheeler";
    const basePrice = PRICE_MAP[vehicleType];
    const totalDays = reservation.total_days || 1;

    const amount = basePrice * totalDays;

    // 🔍 Check payment status
    const [paymentRows] = await db.query(
      "SELECT status FROM Payment WHERE reservation_id = ?",
      [reservation_id]
    );

    let status = "pending";

    if (paymentRows.length > 0) {
      status = paymentRows[0].status;
    }

    res.status(200).json({
      reservation_id,
      amount,
      total_days: totalDays,
      status,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};