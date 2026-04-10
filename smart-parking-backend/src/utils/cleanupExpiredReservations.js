const db = require('../config/db');

const cleanupExpiredReservations = async () => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // ================= CLEANUP LOGIC =================
        // Delete reservations where:
        // 1. Payment is pending OR no payment exists
        // 2. Start date is within next 48 hours (but still in future)

        const query = `
            DELETE r FROM Reservation r
            LEFT JOIN Payment p ON r.id = p.reservation_id
            WHERE 
                (p.status IS NULL OR p.status = 'pending')
                AND r.start_date > NOW()
                AND TIMESTAMPDIFF(HOUR, NOW(), r.start_date) < 48
        `;

        await connection.query(query);

        await connection.commit();
    } catch (error) {
        await connection.rollback();
        console.error("Error cleaning expired reservations:", error);
    } finally {
        connection.release();
    }
};

module.exports = cleanupExpiredReservations;