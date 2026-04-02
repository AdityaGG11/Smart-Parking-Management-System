const db = require("../config/db");

// ================= CREATE RESERVATION =================
exports.createReservation = async (req, res) => {
  const { user_id, slot_id, vehicle_type, start_date, total_days } = req.body;

  if (!user_id || !slot_id || !vehicle_type || !start_date || !total_days) {
    return res.status(400).json({
      message:
        "user_id, slot_id, vehicle_type, start_date, total_days are required",
    });
  }

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const start = new Date(start_date);
    const end = new Date(start);
    end.setDate(start.getDate() + Number(total_days) - 1);
    const end_date = end.toISOString().split("T")[0];

    // ✅ FIXED CONFLICT QUERY
    const [conflict] = await connection.query(
      `SELECT r.id FROM Reservation r
       LEFT JOIN Payment p ON r.id = p.reservation_id
       WHERE r.slot_id = ?
       AND (r.start_date <= ? AND r.end_date >= ?)
       AND (
            p.status = 'paid'
            OR (
              (p.status IS NULL OR p.status = 'pending')
              AND r.created_at >= NOW() - INTERVAL 48 HOUR
            )
       )
       FOR UPDATE`,
      [slot_id, end_date, start_date],
    );

    if (conflict.length > 0) {
      await connection.rollback();
      return res.status(400).json({
        message: "Slot already booked for selected dates",
      });
    }

    const [reservationResult] = await connection.query(
      `INSERT INTO Reservation 
      (user_id, slot_id, vehicle_type, start_date, end_date, total_days)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [user_id, slot_id, vehicle_type, start_date, end_date, total_days],
    );

    await connection.commit();

    res.status(201).json({
      success: true,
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

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // ✅ CORRECT: fetch ONLY this reservation
    const [rows] = await connection.query(
      "SELECT * FROM Reservation WHERE id = ? FOR UPDATE",
      [reservation_id],
    );

    if (rows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Reservation not found" });
    }

    // ✅ Prevent cancel if paid
    const [payment] = await connection.query(
      "SELECT * FROM Payment WHERE reservation_id = ? AND status = 'paid' FOR UPDATE",
      [reservation_id],
    );

    if (payment.length > 0) {
      await connection.rollback();
      return res.status(400).json({
        message: "Cannot cancel a paid reservation",
      });
    }

    await connection.query("DELETE FROM Reservation WHERE id = ?", [
      reservation_id,
    ]);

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
        r.id,
        r.user_id,
        r.slot_id,
        r.vehicle_type,
        r.start_date,
        r.end_date,
        r.total_days,
        p.status AS payment_status,
        p.amount,
        p.transaction_id,
        r.created_at
      FROM Reservation r
      LEFT JOIN Payment p ON r.id = p.reservation_id
      WHERE 
        p.status = 'paid'
        OR (
          (p.status IS NULL OR p.status = 'pending')
          AND r.created_at >= NOW() - INTERVAL 48 HOUR
        )
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
