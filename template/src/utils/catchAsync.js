/**
 * A higher-order function that wraps async Express route handlers to automatically
 * catch any promise rejections and pass them to the next(err) error handler.
 * This eliminates the need for repetitive try...catch blocks inside every controller.
 *
 * @param {Function} fn - An async Express route handler function: (req, res, next) => Promise<void>
 * @returns {Function} A new function that wraps `fn` in a try/catch and calls `next(err)` on failure.
 *
 * @example
 * // Without catchAsync (verbose):
 * router.get('/users', async (req, res, next) => {
 *   try {
 *     const users = await UserService.getAllUsers();
 *     res.json(users);
 *   } catch (err) {
 *     next(err);
 *   }
 * });
 *
 * // With catchAsync (clean):
 * router.get('/users', catchAsync(async (req, res) => {
 *   const users = await UserService.getAllUsers();
 *   res.json(users);
 * }));
 */
export const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
