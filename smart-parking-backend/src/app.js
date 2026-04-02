const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const userRoutes = require('./routes/userRoutes');
const reservationRoutes = require("./routes/reservationRoutes");
const slotRoutes = require('./routes/slotRoutes');
const paymentRoutes = require("./routes/paymentRoutes");

app.use('/api/users', userRoutes);
app.use("/api/reservations", reservationRoutes);
app.use('/api/slots', slotRoutes);

// ✅ FIXED ROUTE
app.use("/api/payment", paymentRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('Smart Parking API running');
});

module.exports = app;