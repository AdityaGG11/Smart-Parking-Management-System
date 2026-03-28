const express = require('express');
const router = express.Router();

const {
    getAllSlots,
    toggleSlotStatus,
    addSlot,
    updateSlotStatus
} = require('../controllers/slotController');

// Public routes
router.get('/', getAllSlots);
router.patch('/:slot_id/toggle', toggleSlotStatus);

// Admin routes
router.post('/admin', addSlot);
router.patch('/admin/:slot_id', updateSlotStatus);
router.patch('/admin/:slot_id/toggle', toggleSlotStatus);

module.exports = router;