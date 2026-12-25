const { z } = require('zod');

/**
 * Schema for validating POST /api/users request bodies.
 */
const createUserSchema = z.object({
  name: z
    .string({
      required_error: 'Name is required',
      invalid_type_error: 'Name must be a string'
    })
    .trim()
    .min(2, 'Name must be at least 2 characters long'),
  email: z
    .string({
      required_error: 'Email is required',
      invalid_type_error: 'Email must be a string'
    })
    .trim()
    .email('Invalid email address'),
  age: z
    .number({
      invalid_type_error: 'Age must be a number'
    })
    .int('Age must be a whole number')
    .positive('Age must be greater than 0')
    .optional()
});

/**
 * Schema for validating PUT /api/users/:id request bodies.
 */
const updateUserSchema = createUserSchema;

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

/**
 * Schema for validating PUT /api/products/:id request bodies.
 */
const updateProductSchema = createProductSchema;

module.exports = {
  createUserSchema,
  updateUserSchema,
  createProductSchema,
  updateProductSchema
};
