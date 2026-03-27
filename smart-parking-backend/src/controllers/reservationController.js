const db = require("../config/db");

// ================= CREATE RESERVATION =================
exports.createReservation = async (req, res) => {
  const { user_id, slot_id } = req.body;

  // ✅ Basic validation
  if (!user_id || !slot_id) {
    return res.status(400).json({ message: "user_id and slot_id are required" });
  }

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Lock slot
    const [slotRows] = await connection.query(
      "SELECT * FROM ParkingSlot WHERE id = ? FOR UPDATE",
      [slot_id]
    );

    if (slotRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Slot not found" });
    }

    const slot = slotRows[0];

    // 2. Check availability
    if (slot.status === "occupied") {
      await connection.rollback();
      return res.status(400).json({ message: "Slot already booked" });
    }

    // 3. Insert reservation
    const [reservationResult] = await connection.query(
      "INSERT INTO Reservation (user_id, slot_id) VALUES (?, ?)",
      [user_id, slot_id]
    );

    // 4. Update slot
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

    // 1. Lock reservation
    const [rows] = await connection.query(
      "SELECT * FROM Reservation WHERE id = ? FOR UPDATE",
      [reservation_id]
    );

    if (rows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Reservation not found" });
    }

    const reservation = rows[0];

    // 2. Delete reservation
    await connection.query(
      "DELETE FROM Reservation WHERE id = ?",
      [reservation_id]
    );

    // 3. Update slot safely
    const [slotCheck] = await connection.query(
      "SELECT * FROM ParkingSlot WHERE id = ?",
      [reservation.slot_id]
    );

    if (slotCheck.length === 0) {
      await connection.rollback();
      return res.status(500).json({ message: "Slot inconsistency detected" });
    }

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
      SELECT r.id, r.user_id, r.slot_id, p.status
      FROM Reservation r
      JOIN ParkingSlot p ON r.slot_id = p.id
    `);

    res.json(rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};