/**
 * db.js – MongoDB connection via Mongoose.
 * Exports connectDB() called once at server startup.
 * Uses the MONGODB_URI from env.js and logs connection status.
 */
import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

let isConnected = false;

export async function connectDB() {
  if (isConnected) {
    logger.info('MongoDB already connected');
    return;
  }

  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      // Mongoose 7+ uses these defaults; listed explicitly for clarity
      serverSelectionTimeoutMS: 5000,
    });

    isConnected = true;
    logger.info(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`MongoDB connection failed: ${error.message}`);
    // Fatal – exit so the process manager can restart cleanly
    process.exit(1);
  }
}

// Graceful disconnect (called on SIGTERM/SIGINT)
export async function disconnectDB() {
  if (!isConnected) return;
  await mongoose.disconnect();
  isConnected = false;
  logger.info('MongoDB disconnected');
}
