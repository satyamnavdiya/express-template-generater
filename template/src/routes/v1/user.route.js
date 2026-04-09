import { Router } from 'express';
import * as userController from '../../controllers/user.controller.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  createUserSchema,
  updateUserSchema,
  userIdSchema,
} from '../../validations/user.validation.js';

const router = Router();

/**
 * @route   GET    /api/v1/users
 * @route   POST   /api/v1/users
 */
router
  .route('/')
  .get(userController.getAllUsers)
  .post(validate(createUserSchema), userController.createUser);

/**
 * @route   GET    /api/v1/users/:id
 * @route   PATCH  /api/v1/users/:id
 * @route   DELETE /api/v1/users/:id
 */
router
  .route('/:id')
  .get(validate(userIdSchema, 'params'), userController.getUserById)
  .patch(validate(userIdSchema, 'params'), validate(updateUserSchema), userController.updateUser)
  .delete(validate(userIdSchema, 'params'), userController.deleteUser);

export default router;
