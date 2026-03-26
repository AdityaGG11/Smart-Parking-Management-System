const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// middleware
app.use(cors());
app.use(express.json());

const userRoutes = require('./routes/userRoutes');

app.use('/api/users', userRoutes);

// test route
app.get('/', (req, res) => {
    res.send('Smart Parking API running');
});

module.exports = app;