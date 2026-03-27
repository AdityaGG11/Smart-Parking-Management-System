const express = require('express');
const router = express.Router();

const {
    getAllSlots,
    toggleSlotStatus
} = require('../controllers/slotController');

router.get('/', getAllSlots);
router.patch('/:slot_id/toggle', toggleSlotStatus);

module.exports = router;