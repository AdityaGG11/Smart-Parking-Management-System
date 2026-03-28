const db = require('../config/db');
const slotModel = require('../models/slotModel');

// ================= GET ALL SLOTS =================
const getAllSlots = async (req, res) => {
    try {
        const slots = await slotModel.getAllSlots();

        res.status(200).json({
            success: true,
            slots
        });

    } catch (error) {
        console.error('Error fetching slots:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// ================= SAFE TOGGLE =================
const toggleSlotStatus = async (req, res) => {
    const { slot_id } = req.params;

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const slotRows = await slotModel.getSlotById(connection, slot_id);

        if (slotRows.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                success: false,
                message: 'Slot not found'
            });
        }

        const slot = slotRows[0];

        if (slot.status === 'occupied') {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: 'Cannot toggle an occupied slot (active reservation exists)'
            });
        }

        await slotModel.updateSlotStatus(connection, slot_id, 'occupied');

        await connection.commit();

        res.status(200).json({
            success: true,
            message: 'Slot marked as occupied'
        });

    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    } finally {
        connection.release();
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


// ================= UPDATE SLOT STATUS (ADMIN) =================
const updateSlotStatus = async (req, res) => {
    const { slot_id } = req.params;
    const { status } = req.body;

    if (!['available', 'occupied'].includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid status'
        });
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Lock slot
        const slotRows = await slotModel.getSlotById(connection, slot_id);

        if (slotRows.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                success: false,
                message: 'Slot not found'
            });
        }

        // 🚫 Prevent breaking reservation integrity
        const [reservation] = await connection.query(
            'SELECT * FROM Reservation WHERE slot_id = ? FOR UPDATE',
            [slot_id]
        );

        if (reservation.length > 0 && status === 'available') {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: 'Cannot mark slot available with active reservation'
            });
        }

        await slotModel.updateSlotStatus(connection, slot_id, status);

        await connection.commit();

        res.status(200).json({
            success: true,
            message: 'Slot updated successfully'
        });

    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    } finally {
        connection.release();
    }
};


module.exports = {
    getAllSlots,
    toggleSlotStatus,
    addSlot,
    updateSlotStatus
};