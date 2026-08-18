const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();
const connectDB = require('./config/db');

const app = express();

// Connect to MongoDB
connectDB();

// Security middleware
app.use(helmet());

const corsOptions = {
  origin: [
    'https://yourdentistjaipur.com',
    'https://www.yourdentistjaipur.com',
    'http://localhost:5173',
    'http://localhost:3000'
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

app.use(cors(corsOptions));
// Note: app.options('*', ...) hata diya - Express 5 me '*' pattern crash karta hai
// (path-to-regexp v6 issue). app.use(cors()) upar preflight OPTIONS requests
// already handle kar leta hai, alag se zaroorat nahi.

app.use(express.json({ limit: '10kb' }));

// Rate limiting - prevent spam/abuse
const appointmentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // max 5 requests per IP in 15 min
  message: {
    success: false,
    error: 'Too many appointment requests. Please try again after 15 minutes.'
  }
});

// Routes
app.use('/api/appointments', appointmentLimiter, require('./routes/appointmentRoutes'));

// Admin routes (login + appointment management)
app.use('/api/admin', require('./routes/authRoutes'));
app.use('/api/admin/appointments', require('./routes/adminAppointmentRoutes'));

// Test route
app.get('/', (req, res) => {
  res.send('Your Dentist Backend is running ✅');
});

// 404 handler - jab galat route hit ho
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});