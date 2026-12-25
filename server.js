const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse incoming JSON request bodies (standard Express middleware)
app.use(express.json());

// Sample in-memory data (no database needed for this warm-up project)
const users = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com' },
  { id: 3, name: 'Charlie Brown', email: 'charlie@example.com' }
];

const products = [
  { id: 1, name: 'Wireless Mouse', price: 24.99 },
  { id: 2, name: 'Mechanical Keyboard', price: 79.99 },
  { id: 3, name: 'USB-C Hub', price: 39.50 }
];

// Route 1: Welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Simple JSON REST API Server!',
    status: 'OK'
  });
});

// Route 2: Get all sample users
app.get('/api/users', (req, res) => {
  res.json(users);
});

// Route 3: Get all sample products
app.get('/api/products', (req, res) => {
  res.json(products);
});

// Route 4: Server status check
app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    message: 'Server is running smoothly'
  });
});

// 404 handler: runs when no route above matched the request
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler: catches unexpected errors without leaking sensitive details
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);

  const statusCode = err.status || 500;
  const message = statusCode === 400
    ? 'Invalid JSON in request body'
    : 'Internal server error';

  res.status(statusCode).json({
    success: false,
    message
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
