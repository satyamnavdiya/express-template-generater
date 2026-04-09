import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

/**
 * Establishes a connection to MongoDB using the MONGO_URI environment variable.
 * Logs connection status and exits the process on failure.
 *
 * @returns {Promise<void>}
 */
export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.MONGO_URI, {
      // These options are defaults in Mongoose 7+ but explicit for clarity
      serverSelectionTimeoutMS: 5000,
    });
    logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

// React to connection events after initial connect
mongoose.connection.on('disconnected', () => {
  logger.warn('⚠️  MongoDB disconnected.');
});
