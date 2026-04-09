import { ApiResponse } from '../utils/ApiResponse.js';
import { catchAsync } from '../utils/catchAsync.js';

/**
 * @desc    Health check endpoint
 * @route   GET /api/v1/health
 * @access  Public
 */
export const healthCheck = catchAsync(async (req, res) => {
  res.status(200).json(
    new ApiResponse(200, { status: 'OK', timestamp: new Date().toISOString() }, 'Server is healthy')
  );
});
