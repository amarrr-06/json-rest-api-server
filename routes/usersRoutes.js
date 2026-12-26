const express = require('express');
const db = require('../db/pool');
const validate = require('../middleware/validate');
const authMiddleware = require('../middleware/authMiddleware');
const { AppError } = require('../middleware/errorHandler');
const { updateProfileSchema } = require('../schemas/validationSchemas');

const router = express.Router();

// All user routes require a valid JWT
router.use(authMiddleware);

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

/**
 * Ensure the authenticated user owns the requested user ID.
 */
function assertOwnership(requestedId, authenticatedUserId) {
  if (requestedId !== authenticatedUserId) {
    throw new AppError('Access denied: you can only access your own account', 403);
  }
}

// GET /api/users/me - Get authenticated user's profile
router.get('/me', async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT id, name, email, age, created_at, updated_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('User not found', 404));
    }

    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/me - Update authenticated user's own profile (name, age only)
router.put('/me', validate(updateProfileSchema), async (req, res, next) => {
  try {
    const { name, age } = req.body;

    const result = await db.query(
      `UPDATE users
       SET name = $1, age = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, name, email, age, created_at, updated_at`,
      [name, age ?? null, req.user.id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('User not found', 404));
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/users/me - Delete authenticated user's own account
router.delete('/me', async (req, res, next) => {
  try {
    const result = await db.query(
      'DELETE FROM users WHERE id = $1 RETURNING id, name, email',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('User not found', 404));
    }

    res.json({
      success: true,
      message: 'Account deleted successfully',
      data: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/users - Return only the authenticated user's own record
router.get('/', async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT id, name, email, age, created_at, updated_at FROM users WHERE id = $1',
      [req.user.id]
    );

    res.json({
      success: true,
      message: 'User retrieved successfully',
      data: result.rows
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:id - Get user by ID (strictly restricted to owner)
router.get('/:id', async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id, 'user ID');
    assertOwnership(id, req.user.id);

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

// PUT /api/users/:id - Update user by ID (strictly restricted to owner)
router.put('/:id', validate(updateProfileSchema), async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id, 'user ID');
    assertOwnership(id, req.user.id);

    const { name, age } = req.body;
    const result = await db.query(
      `UPDATE users
       SET name = $1, age = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, name, email, age, created_at, updated_at`,
      [name, age ?? null, id]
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

// DELETE /api/users/:id - Delete user by ID (strictly restricted to owner)
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id, 'user ID');
    assertOwnership(id, req.user.id);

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
