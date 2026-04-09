import { z } from 'zod';

/**
 * Zod schema for creating a new user.
 * Used by the `validate` middleware on the POST /users route.
 */
export const createUserSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name cannot exceed 50 characters')
    .trim(),

  email: z
    .string({ required_error: 'Email is required' })
    .email('Please provide a valid email address')
    .toLowerCase(),

  password: z
    .string({ required_error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),

  role: z.enum(['user', 'admin']).optional().default('user'),
});

/**
 * Zod schema for updating an existing user (all fields optional).
 */
export const updateUserSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name cannot exceed 50 characters')
    .trim()
    .optional(),

  email: z.string().email('Please provide a valid email address').toLowerCase().optional(),

  isActive: z.boolean().optional(),
});

/**
 * Zod schema for validating a MongoDB ObjectId in URL params.
 */
export const userIdSchema = z.object({
  id: z
    .string({ required_error: 'User ID is required' })
    .regex(/^[a-f\d]{24}$/i, 'Invalid user ID format'),
});
