const db = require('../config/db');

// Get all slots
const getAllSlots = async () => {
    const [rows] = await db.query('SELECT * FROM ParkingSlot');
    return rows;
};

// Get slot by ID (needed for locking later)
const getSlotById = async (connection, slot_id) => {
    const [rows] = await connection.query(
        'SELECT * FROM ParkingSlot WHERE id = ? FOR UPDATE',
        [slot_id]
    );
    return rows;
};

// Update slot status
const updateSlotStatus = async (connection, slot_id, status) => {
    await connection.query(
        'UPDATE ParkingSlot SET status = ? WHERE id = ?',
        [status, slot_id]
    );
};

module.exports = {
    getAllSlots,
    getSlotById,
    updateSlotStatus
};