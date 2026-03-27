const slotModel = require('../models/slotModel');

// Utility: simulate availability
const randomizeStatus = (slots) => {
    return slots.map(slot => ({
        ...slot,
        status: Math.random() > 0.5 ? 'available' : 'occupied'
    }));
};

// GET all slots (with simulated status)
const getAllSlots = async (req, res) => {
    try {
        const slots = await slotModel.getAllSlots();

        const simulatedSlots = randomizeStatus(slots);

        res.status(200).json({
            success: true,
            data: simulatedSlots
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET available slots (based on simulated data)
const getAvailableSlots = async (req, res) => {
    try {
        const slots = await slotModel.getAllSlots();

        const simulatedSlots = randomizeStatus(slots);

        const availableSlots = simulatedSlots.filter(
            slot => slot.status === 'available'
        );

        res.status(200).json({
            success: true,
            data: availableSlots
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllSlots,
    getAvailableSlots
};