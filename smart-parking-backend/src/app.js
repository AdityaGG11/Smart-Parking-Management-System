const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('Smart Parking API running');
});

// Slot Route
const slotRoutes = require('./routes/slotRoutes');
app.use('/api/slots', slotRoutes);

// Reservation Route
const reservationRoutes = require("./routes/reservationRoutes");
app.use("/api/reservations", reservationRoutes);

module.exports = app;