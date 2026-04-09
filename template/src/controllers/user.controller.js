import * as UserService from '../services/user.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { catchAsync } from '../utils/catchAsync.js';

/**
 * @desc    Get all users (paginated)
 * @route   GET /api/v1/users
 * @access  Private (add auth middleware when ready)
 */
export const getAllUsers = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const result = await UserService.getAllUsers({ page, limit });
  res.status(200).json(new ApiResponse(200, result, 'Users fetched successfully'));
});

/**
 * @desc    Get a user by ID
 * @route   GET /api/v1/users/:id
 * @access  Private
 */
export const getUserById = catchAsync(async (req, res) => {
  const user = await UserService.getUserById(req.params.id);
  res.status(200).json(new ApiResponse(200, user, 'User fetched successfully'));
});

/**
 * @desc    Create a new user
 * @route   POST /api/v1/users
 * @access  Public
 */
export const createUser = catchAsync(async (req, res) => {
  const user = await UserService.createUser(req.body);
  res.status(201).json(new ApiResponse(201, user, 'User created successfully'));
});

/**
 * @desc    Update a user by ID
 * @route   PATCH /api/v1/users/:id
 * @access  Private
 */
export const updateUser = catchAsync(async (req, res) => {
  const user = await UserService.updateUser(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, user, 'User updated successfully'));
});

/**
 * @desc    Delete (soft-delete) a user by ID
 * @route   DELETE /api/v1/users/:id
 * @access  Private
 */
export const deleteUser = catchAsync(async (req, res) => {
  await UserService.deleteUser(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'User deleted successfully'));
});
