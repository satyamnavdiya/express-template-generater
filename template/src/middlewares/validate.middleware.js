import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';

/**
 * Factory function that returns an Express middleware to validate request data
 * against a given Zod schema.
 *
 * @param {import('zod').ZodSchema} schema - The Zod schema to validate against.
 * @param {'body' | 'query' | 'params'} [source='body'] - Which part of the request to validate.
 * @returns {import('express').RequestHandler}
 *
 * @example
 * import { validate } from '../middlewares/validate.middleware.js';
 * import { createUserSchema } from '../validations/user.validation.js';
 *
 * router.post('/users', validate(createUserSchema), userController.createUser);
 * router.get('/users/:id', validate(getUserSchema, 'params'), userController.getUser);
 */
export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      // Map ZodError issues into a clean array of { field, message } objects
      const errors = result.error.errors.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new ApiError(422, 'Validation failed', errors));
    }

    // Replace the request data with the Zod-parsed (and potentially transformed) data
    req[source] = result.data;
    next();
  };
};
