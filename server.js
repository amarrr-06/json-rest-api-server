const express = require('express');
const validate = require('./middleware/validate');
const { AppError, errorHandler } = require('./middleware/errorHandler');
const {
  createUserSchema,
  createProductSchema
} = require('./schemas/validationSchemas');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse incoming JSON request bodies
app.use(express.json());

// Sample in-memory data
const users = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', age: 28 },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', age: 34 },
  { id: 3, name: 'Charlie Brown', email: 'charlie@example.com', age: 22 }
];

const products = [
  { id: 1, name: 'Wireless Mouse', price: 24.99 },
  { id: 2, name: 'Mechanical Keyboard', price: 79.99 },
  { id: 3, name: 'USB-C Hub', price: 39.50 }
];

// Route 1: Welcome route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the Simple JSON REST API Server!',
    data: { status: 'OK' }
  });
});

// Route 2: Get all users
app.get('/api/users', (req, res) => {
  res.json({
    success: true,
    message: 'Users retrieved successfully',
    data: users
  });
});

// Route 3: Create a new user (with Zod request-body validation)
app.post('/api/users', validate(createUserSchema), (req, res, next) => {
  const { name, email, age } = req.body;

  const existingUser = users.find(
    (user) => user.email.toLowerCase() === email.toLowerCase()
  );
  if (existingUser) {
    return next(new AppError('A user with this email already exists', 409));
  }

  const newUser = {
    id: users.length + 1,
    name,
    email,
    ...(age !== undefined ? { age } : {})
  };

  users.push(newUser);

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: newUser
  });
});

// Route 4: Get all products
app.get('/api/products', (req, res) => {
  res.json({
    success: true,
    message: 'Products retrieved successfully',
    data: products
  });
});

// Route 5: Create a new product (with Zod request-body validation)
app.post('/api/products', validate(createProductSchema), (req, res) => {
  const { name, price } = req.body;

  const newProduct = {
    id: products.length + 1,
    name,
    price
  };

  products.push(newProduct);

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: newProduct
  });
});

// Route 6: Server status check
app.get('/api/status', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running smoothly',
    data: { status: 'running' }
  });
});

// Route 7: Test route to verify unexpected server errors are handled safely
app.get('/api/test-error', (req, res, next) => {
  next(new Error('Simulated unexpected server failure'));
});

// 404 handler: forwards unknown routes to the centralized error handler
app.use((req, res, next) => {
  next(new AppError('Route not found', 404));
});

// Centralized error-handling middleware (must be registered last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
