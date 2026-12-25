const express = require('express');
const db = require('../db/pool');
const validate = require('../middleware/validate');
const { AppError } = require('../middleware/errorHandler');
const {
  createUserSchema,
  updateUserSchema
} = require('../schemas/validationSchemas');

const router = express.Router();

/**
 * Parse and validate a positive integer route parameter.
 */
function parsePositiveId(rawId, label = 'ID') {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label} parameter`, 400);
  }
  return id;
}

// GET /api/users - Get all users
router.get('/', async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT id, name, email, age, created_at, updated_at FROM users ORDER BY id ASC'
    );

    res.json({
      success: true,
      message: 'Users retrieved successfully',
      data: result.rows
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:id - Get a single user by ID
router.get('/:id', async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id, 'user ID');
    const result = await db.query(
      'SELECT id, name, email, age, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('User not found', 404));
    }

    res.json({
      success: true,
      message: 'User retrieved successfully',
      data: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/users - Create a new user
router.post('/', validate(createUserSchema), async (req, res, next) => {
  try {
    const { name, email, age } = req.body;
    const result = await db.query(
      `INSERT INTO users (name, email, age)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, age, created_at, updated_at`,
      [name, email, age ?? null]
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/:id - Update an existing user
router.put('/:id', validate(updateUserSchema), async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id, 'user ID');
    const { name, email, age } = req.body;

    const result = await db.query(
      `UPDATE users
       SET name = $1, email = $2, age = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING id, name, email, age, created_at, updated_at`,
      [name, email, age ?? null, id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('User not found', 404));
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/users/:id - Delete a user
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id, 'user ID');
    const result = await db.query(
      'DELETE FROM users WHERE id = $1 RETURNING id, name, email',
      [id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('User not found', 404));
    }

    res.json({
      success: true,
      message: 'User deleted successfully',
      data: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

