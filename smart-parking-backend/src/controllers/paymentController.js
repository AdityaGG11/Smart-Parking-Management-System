const db = require("../config/db");

const PRICE_MAP = {
  two_wheeler: 100,
  four_wheeler: 200,
  heavy: 550,
};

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
      [reservation_id],
    );

    if (reservationRows.length === 0) {
      throw new Error("Reservation not found");
    }

    const reservation = reservationRows[0];

    const vehicleType = reservation.vehicle_type || "four_wheeler";
    const basePrice = PRICE_MAP[vehicleType];
    const totalDays = reservation.total_days || 1;

    const amount = basePrice * totalDays;

    // 🔴 Prevent duplicate payment (with lock)
    const [existingPayment] = await connection.query(
      "SELECT * FROM Payment WHERE reservation_id = ? FOR UPDATE",
      [reservation_id],
    );

    if (existingPayment.length > 0) {
      throw new Error("Payment already exists");
    }

    const transaction_id =
      "TXN_" + Date.now() + "_" + Math.floor(Math.random() * 1000);

    await connection.query(
      "INSERT INTO Payment (reservation_id, amount, status, transaction_id) VALUES (?, ?, ?, ?)",
      [reservation_id, amount, "paid", transaction_id],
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
