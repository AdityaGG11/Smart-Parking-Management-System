const express = require('express');
const router = express.Router();

const {
    getAllSlots,
    toggleSlotStatus,
    addSlot,
    updateSlotStatus
} = require('../controllers/slotController');

// ================= PUBLIC =================

// ✅ Updated: now requires ?date=
router.get('/', getAllSlots);

// legacy (non-authoritative)
router.patch('/:slot_id/toggle', toggleSlotStatus);


// ================= ADMIN =================
router.post('/admin', addSlot);

// non-authoritative updates
router.patch('/admin/:slot_id', updateSlotStatus);
router.patch('/admin/:slot_id/toggle', toggleSlotStatus);

module.exports = router;