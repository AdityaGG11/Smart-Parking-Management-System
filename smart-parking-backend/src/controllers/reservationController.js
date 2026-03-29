const db = require("../config/db");

// ================= CREATE RESERVATION =================
exports.createReservation = async (req, res) => {
  const { user_id, slot_id } = req.body;

  if (!user_id || !slot_id) {
    return res.status(400).json({ message: "user_id and slot_id are required" });
  }

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Lock slot
    const [slotRows] = await connection.query(
      "SELECT * FROM ParkingSlot WHERE id = ? FOR UPDATE",
      [slot_id]
    );

    if (slotRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Slot not found" });
    }

    const slot = slotRows[0];

    if (slot.status === "occupied") {
      await connection.rollback();
      return res.status(400).json({ message: "Slot already booked" });
    }

    // Create reservation
    const [reservationResult] = await connection.query(
      "INSERT INTO Reservation (user_id, slot_id) VALUES (?, ?)",
      [user_id, slot_id]
    );

    // Update slot
    await connection.query(
      "UPDATE ParkingSlot SET status = 'occupied' WHERE id = ?",
      [slot_id]
    );

    await connection.commit();

    res.status(201).json({
      message: "Reservation successful",
      reservation_id: reservationResult.insertId,
    });

  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Server error" });
  } finally {
    connection.release();
  }
};

// ================= CANCEL RESERVATION =================
exports.cancelReservation = async (req, res) => {
  const { reservation_id } = req.params;

  if (!reservation_id) {
    return res.status(400).json({ message: "reservation_id is required" });
  }

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Lock reservation
    const [rows] = await connection.query(
      "SELECT * FROM Reservation WHERE id = ? FOR UPDATE",
      [reservation_id]
    );

    if (rows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Reservation not found" });
    }

    const reservation = rows[0];

    // Lock & check payment
    const [payment] = await connection.query(
      "SELECT * FROM Payment WHERE reservation_id = ? AND status = 'paid' FOR UPDATE",
      [reservation_id]
    );

    if (payment.length > 0) {
      await connection.rollback();
      return res.status(400).json({ message: "Cannot cancel a paid reservation" });
    }

    // Lock slot
    const [slotRows] = await connection.query(
      "SELECT * FROM ParkingSlot WHERE id = ? FOR UPDATE",
      [reservation.slot_id]
    );

    if (slotRows.length === 0) {
      await connection.rollback();
      return res.status(500).json({ message: "Slot inconsistency detected" });
    }

    // Delete reservation
    await connection.query(
      "DELETE FROM Reservation WHERE id = ?",
      [reservation_id]
    );

    // Update slot
    await connection.query(
      "UPDATE ParkingSlot SET status = 'available' WHERE id = ?",
      [reservation.slot_id]
    );

    await connection.commit();

    res.json({ message: "Reservation cancelled successfully" });

  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Server error" });
  } finally {
    connection.release();
  }
};

// ================= GET ALL RESERVATIONS =================
exports.getAllReservations = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        r.id, -- ✅ FIX: return as 'id'
        r.user_id,
        r.slot_id,
        ps.status AS slot_status,
        p.status AS payment_status,
        p.amount,
        p.transaction_id,
        p.created_at
      FROM Reservation r
      JOIN ParkingSlot ps ON r.slot_id = ps.id
      LEFT JOIN Payment p ON r.id = p.reservation_id
    `);

    res.json(rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};