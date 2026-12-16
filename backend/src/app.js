const movieRoutes = require('./routes/movieRoutes');


const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('Movie Ticket Booking API running'));
app.use('/api/auth', authRoutes);
app.use("/api/movies", movieRoutes);

// Handle unknown routes
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

module.exports = app;