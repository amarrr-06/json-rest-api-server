const { z } = require('zod');

/**
 * Schema for validating POST /api/auth/register request bodies.
 */
const registerSchema = z.object({
  name: z
    .string({
      required_error: 'Name is required',
      invalid_type_error: 'Name must be a string'
    })
    .trim()
    .min(2, 'Name must be at least 2 characters long')
    .max(100, 'Name must be at most 100 characters long'),
  email: z
    .string({
      required_error: 'Email is required',
      invalid_type_error: 'Email must be a string'
    })
    .trim()
    .toLowerCase()
    .email('Invalid email address'),
  password: z
    .string({
      required_error: 'Password is required',
      invalid_type_error: 'Password must be a string'
    })
    .min(8, 'Password must be at least 8 characters long')
    .max(100, 'Password must be at most 100 characters long'),
  age: z
    .number({
      invalid_type_error: 'Age must be a number'
    })
    .int('Age must be a whole number')
    .positive('Age must be greater than 0')
    .optional()
});

/**
 * Schema for validating POST /api/auth/login request bodies.
 */
const loginSchema = z.object({
  email: z
    .string({
      required_error: 'Email is required',
      invalid_type_error: 'Email must be a string'
    })
    .trim()
    .toLowerCase()
    .email('Invalid email address'),
  password: z
    .string({
      required_error: 'Password is required',
      invalid_type_error: 'Password must be a string'
    })
    .min(1, 'Password is required')
});

/**
 * Schema for validating PUT /api/users/me and PUT /api/users/:id.
 * Intentionally excludes id, email, and password so users cannot alter them here.
 */
const updateProfileSchema = z.object({
  name: z
    .string({
      required_error: 'Name is required',
      invalid_type_error: 'Name must be a string'
    })
    .trim()
    .min(2, 'Name must be at least 2 characters long')
    .max(100, 'Name must be at most 100 characters long'),
  age: z
    .number({
      invalid_type_error: 'Age must be a number'
    })
    .int('Age must be a whole number')
    .positive('Age must be greater than 0')
    .optional()
});

/**
 * Schema for validating POST /api/products request bodies.
 */
const createProductSchema = z.object({
  name: z
    .string({
      required_error: 'Product name is required',
      invalid_type_error: 'Product name must be a string'
    })
    .trim()
    .min(2, 'Product name must be at least 2 characters long'),
  price: z
    .number({
      required_error: 'Price is required',
      invalid_type_error: 'Price must be a number'
    })
    .positive('Price must be greater than 0')
});

const updateProductSchema = createProductSchema;

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  createProductSchema,
  updateProductSchema
};
