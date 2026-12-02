/**
 * server.js – DueMate Express application entry point.
 *
 * Startup sequence:
 *   1. Load env
 *   2. Connect MongoDB
 *   3. Register domain event listeners
 *   4. Mount middleware (security, parsing, logging)
 *   5. Mount routes
 *   6. Mount error handlers
 *   7. Start HTTP server
 *   8. Register graceful shutdown hooks
 */
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import { registerListeners } from './events/listeners/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';

// Routes
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
// TODO Phase 4: import reminderRoutes from './routes/reminderRoutes.js'
// TODO Phase 4: import notificationRoutes from './routes/notificationRoutes.js'
// TODO Phase 5: import eventRoutes from './routes/eventRoutes.js'
// TODO Phase 6: import noteRoutes from './routes/noteRoutes.js'
// TODO Phase 7: import commentRoutes from './routes/commentRoutes.js'
// TODO Phase 8: import googleRoutes from './routes/googleRoutes.js'
// TODO Phase 9: import dashboardRoutes from './routes/dashboardRoutes.js'
// TODO Phase 9: import searchRoutes from './routes/searchRoutes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Ensure domain event listeners are active for both HTTP server and Supertest
registerListeners();

// ── Security ───────────────────────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow serving uploads
  }),
);

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,         // allow cookies
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

// Auth-route rate limiter (applied per route in Phase 2; global fallback here)
const globalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use(globalLimiter);

// ── Parsing ────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ── HTTP request logging ───────────────────────────────────────
if (env.isDev()) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ── Static file serving for uploads ───────────────────────────
// Files at /uploads/filename are served directly.
// In Phase 10 this is replaced by Cloudinary URLs.
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ── Routes ─────────────────────────────────────────────────────
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
// TODO Phase 4: app.use('/api/reminders', reminderRoutes)
// TODO Phase 4: app.use('/api/notifications', notificationRoutes)
// TODO Phase 5: app.use('/api/events', eventRoutes)
// TODO Phase 6: app.use('/api/notes', noteRoutes)
// TODO Phase 7: app.use('/api/comments', commentRoutes)
// TODO Phase 8: app.use('/api/google', googleRoutes)
// TODO Phase 9: app.use('/api/dashboard', dashboardRoutes)
// TODO Phase 9: app.use('/api/search', searchRoutes)

// ── Error handling (must be last) ──────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start ──────────────────────────────────────────────────────
async function start() {
  await connectDB();

  const server = app.listen(env.PORT, () => {
    logger.info(`DueMate server running on http://localhost:${env.PORT} [${env.NODE_ENV}]`);
    logger.info(`Health check: http://localhost:${env.PORT}/api/health`);
  });

  // ── Graceful shutdown ───────────────────────────────────────
  async function shutdown(signal) {
    logger.info(`${signal} received – shutting down gracefully`);
    server.close(async () => {
      await disconnectDB();
      logger.info('Server closed');
      process.exit(0);
    });
    // Force exit after 10 s if still pending
    setTimeout(() => process.exit(1), 10_000);
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled rejection:', reason);
  });
}

if (env.NODE_ENV !== 'test') {
  start();
}

export default app; // exported for Supertest in Jest suites
