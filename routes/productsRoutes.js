const express = require('express');
const db = require('../db/pool');
const validate = require('../middleware/validate');
const { AppError } = require('../middleware/errorHandler');
const {
  createProductSchema,
  updateProductSchema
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

/**
 * Convert PostgreSQL NUMERIC price string to a JavaScript number.
 */
function formatProduct(row) {
  return {
    ...row,
    price: Number(row.price)
  };
}

// GET /api/products - Get all products
router.get('/', async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT id, name, price, created_at, updated_at FROM products ORDER BY id ASC'
    );

    res.json({
      success: true,
      message: 'Products retrieved successfully',
      data: result.rows.map(formatProduct)
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id - Get a single product by ID
router.get('/:id', async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id, 'product ID');
    const result = await db.query(
      'SELECT id, name, price, created_at, updated_at FROM products WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('Product not found', 404));
    }

    res.json({
      success: true,
      message: 'Product retrieved successfully',
      data: formatProduct(result.rows[0])
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/products - Create a new product
router.post('/', validate(createProductSchema), async (req, res, next) => {
  try {
    const { name, price } = req.body;
    const result = await db.query(
      `INSERT INTO products (name, price)
       VALUES ($1, $2)
       RETURNING id, name, price, created_at, updated_at`,
      [name, price]
    );

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: formatProduct(result.rows[0])
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/products/:id - Update an existing product
router.put('/:id', validate(updateProductSchema), async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id, 'product ID');
    const { name, price } = req.body;

    const result = await db.query(
      `UPDATE products
       SET name = $1, price = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, name, price, created_at, updated_at`,
      [name, price, id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('Product not found', 404));
    }

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: formatProduct(result.rows[0])
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id - Delete a product
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id, 'product ID');
    const result = await db.query(
      'DELETE FROM products WHERE id = $1 RETURNING id, name, price',
      [id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('Product not found', 404));
    }

    res.json({
      success: true,
      message: 'Product deleted successfully',
      data: formatProduct(result.rows[0])
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

