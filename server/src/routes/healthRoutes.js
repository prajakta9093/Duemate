/**
 * healthRoutes.js – System health check endpoint.
 * GET /api/health  →  { success: true, status: "ok", timestamp, uptime, env }
 */
import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

router.get('/', (_req, res) => {
  const dbState = ['disconnected', 'connected', 'connecting', 'disconnecting'];

  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'DueMate API',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    env: process.env.NODE_ENV || 'development',
    db: dbState[mongoose.connection.readyState] || 'unknown',
  });
});

export default router;
