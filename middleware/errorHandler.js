const { ZodError } = require('zod');

/**
 * Custom application error for known, operational errors (e.g., 400, 404, 409).
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

/**
 * Centralized Express error-handling middleware.
 * Formats validation errors, database errors, application errors, and
 * unexpected server errors into consistent JSON responses without exposing
 * stack traces or internal details.
 */
const errorHandler = (err, req, res, next) => {
  const isDev = process.env.NODE_ENV !== 'production';

  // 1. Zod schema validation errors
  if (err instanceof ZodError || err.name === 'ZodError') {
    const errors = err.issues.map((issue) => ({
      field: issue.path.length > 0 ? issue.path.join('.') : 'body',
      message: issue.message
    }));

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  // 2. Malformed JSON in request body (from express.json())
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format in request body',
      errors: [
        {
          field: 'body',
          message: 'Request body must be valid JSON'
        }
      ]
    });
  }

  // 3. Known application errors (AppError)
  if (err instanceof AppError || err.isOperational) {
    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message
    });
  }

  // 4. PostgreSQL constraint / syntax errors
  if (err.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'A record with this unique value already exists'
    });
  }

  if (err.code === '22P02') {
    return res.status(400).json({
      success: false,
      message: 'Invalid input syntax'
    });
  }

  if (err.code === '23503') {
    return res.status(400).json({
      success: false,
      message: 'Referenced record does not exist'
    });
  }

  if (err.code === '23514') {
    return res.status(400).json({
      success: false,
      message: 'Input value violates database constraint'
    });
  }

  // 5. Unexpected server / database connection errors: log details only in server console
  if (isDev) {
    console.error('Unexpected server error:', err);
  } else {
    console.error('Unexpected server error:', err.message);
  }

  return res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
};

module.exports = {
  AppError,
  errorHandler
};
