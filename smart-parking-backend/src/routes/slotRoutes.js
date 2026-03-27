const express = require('express');
const router = express.Router();
const slotController = require('../controllers/slotController');

// Routes
router.get('/', slotController.getAllSlots);
router.get('/available', slotController.getAvailableSlots);

module.exports = router;