// index.js
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const morgan = require('morgan');

// We will create these route files later
const authRoutes = require('./routes/authRoutes');
const availabilityRoutes = require('./routes/availabilityRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

// Parse JSON request bodies
app.use(express.json());

// Parse cookies from the browser
app.use(cookieParser());

// Log all incoming HTTP requests
app.use(morgan('combined'));

// Allow requests from your frontend (change origin later if needed)
app.use(
  cors({
    origin: 'http://localhost:3000',
    credentials: true
  })
);

// Register route modules
app.use('/auth', authRoutes);
app.use('/events', availabilityRoutes);
app.use('/dashboard', dashboardRoutes);

// Simple health check route
app.get('/', (req, res) => {
  res.json({ message: 'TeamMaster backend is running' });
});

module.exports = app;
