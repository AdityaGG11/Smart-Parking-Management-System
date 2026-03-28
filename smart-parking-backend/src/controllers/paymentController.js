const db = require("../config/db");

const SLOT_PRICE = 100; // ✅ Fixed price

exports.payReservation = async (req, res) => {
  const { reservation_id, amount } = req.body;
  const connection = await db.getConnection();

  try {
    // ✅ BASIC VALIDATION
    if (!reservation_id || amount == null) {
      return res.status(400).json({ error: "reservation_id and amount are required" });
    }

    if (typeof amount !== "number" || amount <= 0) {
      return res.status(400).json({ error: "Amount must be a positive number" });
    }

    // ✅ FIXED PRICE VALIDATION (NEW)
    if (amount !== SLOT_PRICE) {
      return res.status(400).json({ error: `Payment must be exactly ${SLOT_PRICE}` });
    }

    await connection.beginTransaction();

    // Lock reservation
    const [reservation] = await connection.query(
      "SELECT * FROM Reservation WHERE id = ? FOR UPDATE",
      [reservation_id]
    );

    if (reservation.length === 0) {
      throw new Error("Reservation not found");
    }

    // Prevent duplicate payment
    const [existingPayment] = await connection.query(
      "SELECT * FROM Payment WHERE reservation_id = ?",
      [reservation_id]
    );

    if (existingPayment.length > 0) {
      throw new Error("Payment already exists");
    }

    // Generate transaction ID
    const transaction_id = "TXN_" + Date.now() + "_" + Math.floor(Math.random() * 1000);

    // Insert payment
    await connection.query(
      "INSERT INTO Payment (reservation_id, amount, status, transaction_id) VALUES (?, ?, ?, ?)",
      [reservation_id, amount, "paid", transaction_id]
    );

    await connection.commit();

    res.status(200).json({
      message: "Payment successful",
      transaction_id
    });

  } catch (error) {
    await connection.rollback();
    res.status(400).json({ error: error.message });
  } finally {
    connection.release();
  }
};