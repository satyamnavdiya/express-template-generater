/**
 * @class ApiResponse
 * A standardized success response wrapper to ensure all API responses have a consistent shape.
 *
 * @example
 * // In a controller:
 * return res.status(200).json(new ApiResponse(200, user, 'User fetched successfully'));
 */
export class ApiResponse {
  /**
   * @param {number} statusCode - HTTP status code.
   * @param {*} data - The response payload (object, array, etc.).
   * @param {string} [message='Success'] - Human-readable success message.
   */
  constructor(statusCode, data, message = 'Success') {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
  }
}
