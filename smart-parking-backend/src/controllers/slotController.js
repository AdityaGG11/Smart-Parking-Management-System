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

        // Lock slot using model
        const slotRows = await slotModel.getSlotById(connection, slot_id);

        if (slotRows.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                success: false,
                message: 'Slot not found'
            });
        }

        const slot = slotRows[0];

        // 🚫 Prevent breaking reservation logic
        if (slot.status === 'occupied') {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: 'Cannot toggle an occupied slot (active reservation exists)'
            });
        }

        // Only allow manual marking → occupied (simulation)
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

module.exports = {
    getAllSlots,
    toggleSlotStatus
};