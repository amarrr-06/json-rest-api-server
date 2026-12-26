require('dotenv').config();
const express = require('express');
const db = require('./db/pool');
const authRoutes = require('./routes/authRoutes');
const usersRoutes = require('./routes/usersRoutes');
const productsRoutes = require('./routes/productsRoutes');
const { AppError, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// Welcome route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the Secured PostgreSQL JSON REST API Server!',
    data: { status: 'OK' }
  });
});

// Server and database health check
app.get('/api/status', async (req, res, next) => {
  try {
    await db.query('SELECT 1');
    res.json({
      success: true,
      message: 'Server and PostgreSQL database are running smoothly',
      data: { status: 'running', database: 'connected' }
    });
  } catch (err) {
    next(err);
  }
});

// Authentication routes (public, rate-limited)
app.use('/api/auth', authRoutes);

// Protected user routes (JWT + strict ownership)
app.use('/api/users', usersRoutes);

// Products CRUD routes (Level 3)
app.use('/api/products', productsRoutes);

// Test route to verify unexpected server errors are handled safely
app.get('/api/test-error', (req, res, next) => {
  next(new Error('Simulated unexpected server failure'));
});

// 404 handler: forwards unknown routes to the centralized error handler
app.use((req, res, next) => {
  next(new AppError('Route not found', 404));
});

// Centralized error-handling middleware (must be registered last)
app.use(errorHandler);

module.exports = app;

