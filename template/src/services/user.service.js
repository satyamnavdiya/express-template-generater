import { User } from '../models/user.model.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Service layer for User operations. Contains the core business logic.
 * Controllers should call these methods and NOT interact with the DB directly.
 */

/**
 * Fetches a paginated list of all active users.
 *
 * @param {object} options - Pagination options.
 * @param {number} [options.page=1] - Page number.
 * @param {number} [options.limit=10] - Results per page.
 * @returns {Promise<{users: IUser[], total: number, page: number, totalPages: number}>}
 */
export const getAllUsers = async ({ page = 1, limit = 10 } = {}) => {
  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find({ isActive: true }).skip(skip).limit(limit).lean(),
    User.countDocuments({ isActive: true }),
  ]);
  return { users, total, page, totalPages: Math.ceil(total / limit) };
};

/**
 * Fetches a single user by their ID.
 *
 * @param {string} id - The MongoDB ObjectId of the user.
 * @returns {Promise<IUser>}
 * @throws {ApiError} 404 if user is not found.
 */
export const getUserById = async (id) => {
  const user = await User.findById(id).lean();
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return user;
};

/**
 * Creates a new user in the database.
 *
 * @param {object} userData - Data for the new user (validated by Zod beforehand).
 * @returns {Promise<IUser>}
 * @throws {ApiError} 409 if a user with the given email already exists.
 */
export const createUser = async (userData) => {
  const existingUser = await User.findOne({ email: userData.email });
  if (existingUser) {
    throw new ApiError(409, `A user with email "${userData.email}" already exists.`);
  }
  const user = await User.create(userData);
  // Return user object without sensitive fields
  return user.toJSON();
};

/**
 * Updates an existing user by ID.
 *
 * @param {string} id - The MongoDB ObjectId of the user to update.
 * @param {object} updateData - Fields to update.
 * @returns {Promise<IUser>}
 * @throws {ApiError} 404 if user is not found.
 */
export const updateUser = async (id, updateData) => {
  const user = await User.findByIdAndUpdate(id, updateData, {
    new: true,          // Return the updated document
    runValidators: true, // Run Mongoose schema validators on update
  }).lean();

  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return user;
};

/**
 * Soft-deletes a user by setting `isActive` to false.
 * Prefer soft delete over hard delete to preserve data integrity.
 *
 * @param {string} id - The MongoDB ObjectId of the user to delete.
 * @returns {Promise<void>}
 * @throws {ApiError} 404 if user is not found.
 */
export const deleteUser = async (id) => {
  const user = await User.findByIdAndUpdate(id, { isActive: false }, { new: true });
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
};
