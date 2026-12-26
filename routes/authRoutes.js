const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const db = require('../db/pool');
const validate = require('../middleware/validate');
const { AppError } = require('../middleware/errorHandler');
const { registerSchema, loginSchema } = require('../schemas/validationSchemas');

const router = express.Router();

// Rate limiter to reduce brute-force login/registration attempts
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'test' ? 1000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.'
  }
});

router.use(authLimiter);

// POST /api/auth/register - Register a new user
router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password, age } = req.body;

    const existing = await db.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existing.rows.length > 0) {
      return next(new AppError('Email is already registered', 409));
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const result = await db.query(
      `INSERT INTO users (name, email, password_hash, age)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, age, created_at, updated_at`,
      [name, email, passwordHash, age ?? null]
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login - Authenticate user and return a JWT
router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const result = await db.query(
      `SELECT id, name, email, password_hash, age, created_at, updated_at
       FROM users
       WHERE email = $1`,
      [email]
    );

    const user = result.rows[0];
    if (!user || !user.password_hash) {
      return next(new AppError('Invalid email or password', 401));
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return next(new AppError('Invalid email or password', 401));
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(new Error('JWT_SECRET is not configured'));
    }

    const token = jwt.sign(
      { userId: user.id },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      age: user.age,
      created_at: user.created_at,
      updated_at: user.updated_at
    };

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: safeUser
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
