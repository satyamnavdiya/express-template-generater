import { Router } from 'express';
import healthRouter from './health.route.js';
import userRouter from './user.route.js';

const router = Router();

/**
 * Mount all v1 route modules here.
 * Adding a new resource is as simple as: router.use('/resource', resourceRouter)
 */
router.use('/health', healthRouter);
router.use('/users', userRouter);

export default router;
