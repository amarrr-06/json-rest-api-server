/**
 * Middleware factory that validates req.body against a Zod schema.
 * Passes any validation failure to the centralized error handler.
 */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body || {});

  if (!result.success) {
    return next(result.error);
  }

  // Replace req.body with the parsed and trimmed/validated data
  req.body = result.data;
  next();
};

module.exports = validate;

