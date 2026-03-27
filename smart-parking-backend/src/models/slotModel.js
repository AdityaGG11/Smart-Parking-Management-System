const db = require('../config/db');

// Get all slots
const getAllSlots = async () => {
    const [rows] = await db.query('SELECT * FROM ParkingSlot');
    return rows;
};

// Get available slots
const getAvailableSlots = async () => {
    const [rows] = await db.query(
        "SELECT * FROM ParkingSlot WHERE status = 'available'"
    );
    return rows;
};

module.exports = {
    getAllSlots,
    getAvailableSlots
};