const db = require('../config/db');
const cleanupExpiredReservations = require('../utils/cleanupExpiredReservations');

// ================= GET SLOTS (DATE-BASED) =================
const getAllSlots = async (req, res) => {
    const { date } = req.query;

    try {
        if (!date) {
            return res.status(400).json({
                success: false,
                message: 'Date is required (YYYY-MM-DD)'
            });
        }

        // ================= 🔴 CLEANUP FIRST (CRITICAL) =================
        await cleanupExpiredReservations();

        const connection = await db.getConnection();

        try {
            const [slots] = await connection.execute(
                `
                SELECT 
                    ps.id,
                    CASE 
                        WHEN EXISTS (
                            SELECT 1 FROM Reservation r
                            LEFT JOIN Payment p ON r.id = p.reservation_id
                            WHERE r.slot_id = ps.id
                            AND r.start_date <= ?
                            AND r.end_date >= ?
                            AND (
                                p.status = 'paid'
                                OR (
                                    (p.status IS NULL OR p.status = 'pending')
                                    AND r.created_at >= NOW() - INTERVAL 48 HOUR
                                )
                            )
                        )
                        THEN 'occupied'
                        ELSE 'available'
                    END AS status
                FROM ParkingSlot ps
                `,
                [date, date]
            );

            res.status(200).json({
                success: true,
                slots
            });

        } finally {
            connection.release();
        }

    } catch (error) {
        console.error('Error fetching slots:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


// ================= SAFE TOGGLE (LEGACY ONLY) =================
const toggleSlotStatus = async (req, res) => {
    const { slot_id } = req.params;

    try {
        const connection = await db.getConnection();

        try {
            const [rows] = await connection.execute(
                'SELECT status FROM ParkingSlot WHERE id = ?',
                [slot_id]
            );

            if (rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Slot not found'
                });
            }

            const newStatus =
                rows[0].status === 'available' ? 'occupied' : 'available';

            await connection.execute(
                'UPDATE ParkingSlot SET status = ? WHERE id = ?',
                [newStatus, slot_id]
            );

            res.status(200).json({
                success: true,
                message: 'Slot status toggled (non-authoritative)'
            });

        } finally {
            connection.release();
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


// ================= ADD SLOT (ADMIN) =================
const addSlot = async (req, res) => {
    const { status } = req.body;

    if (!status || !['available', 'occupied'].includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid status'
        });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO ParkingSlot (status) VALUES (?)',
            [status]
        );

        res.status(201).json({
            success: true,
            message: 'Slot created successfully',
            slot_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


// ================= UPDATE SLOT STATUS (ADMIN - NON-AUTHORITATIVE) =================
const updateSlotStatus = async (req, res) => {
    const { slot_id } = req.params;
    const { status } = req.body;

    if (!['available', 'occupied'].includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid status'
        });
    }

    try {
        const [result] = await db.query(
            'UPDATE ParkingSlot SET status = ? WHERE id = ?',
            [status, slot_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Slot not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Slot updated (non-authoritative)'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


module.exports = {
    getAllSlots,
    toggleSlotStatus,
    addSlot,
    updateSlotStatus
};