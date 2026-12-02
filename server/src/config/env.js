/**
 * env.js – centralised environment variable loader.
 * Loads dotenv in non-production environments and exports
 * typed/validated config values consumed across the app.
 */
import { config } from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env from server root (one level up from src/config/)
config({ path: path.resolve(__dirname, '../../.env') });

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optionalEnv(name, defaultValue = '') {
  return process.env[name] || defaultValue;
}

export const env = {
  NODE_ENV: optionalEnv('NODE_ENV', 'development'),
  PORT: parseInt(optionalEnv('PORT', '5000'), 10),

  CLIENT_URL: optionalEnv('CLIENT_URL', 'http://localhost:5173'),
  SERVER_URL: optionalEnv('SERVER_URL', 'http://localhost:5000'),

  MONGODB_URI: requireEnv('MONGODB_URI'),

  JWT_SECRET: requireEnv('JWT_SECRET'),
  JWT_EXPIRES_IN: optionalEnv('JWT_EXPIRES_IN', '7d'),

  EMAIL_PROVIDER: optionalEnv('EMAIL_PROVIDER', 'ethereal'),
  SMTP_HOST: optionalEnv('SMTP_HOST'),
  SMTP_PORT: parseInt(optionalEnv('SMTP_PORT', '587'), 10),
  SMTP_USER: optionalEnv('SMTP_USER'),
  SMTP_PASS: optionalEnv('SMTP_PASS'),
  EMAIL_FROM: optionalEnv('EMAIL_FROM', 'DueMate <no-reply@duemate.app>'),

  RESET_TOKEN_EXPIRES_MS: parseInt(
    optionalEnv('RESET_TOKEN_EXPIRES_MS', '3600000'),
    10,
  ),

  UPLOAD_MAX_SIZE_BYTES: parseInt(
    optionalEnv('UPLOAD_MAX_SIZE_BYTES', '10485760'),
    10,
  ),
  UPLOAD_ALLOWED_TYPES: optionalEnv(
    'UPLOAD_ALLOWED_TYPES',
    'image/jpeg,image/png,image/gif,application/pdf,text/plain',
  ).split(','),

  // Google Calendar – Phase 8
  GOOGLE_CLIENT_ID: optionalEnv('GOOGLE_CLIENT_ID'),
  GOOGLE_CLIENT_SECRET: optionalEnv('GOOGLE_CLIENT_SECRET'),
  GOOGLE_REDIRECT_URI: optionalEnv(
    'GOOGLE_REDIRECT_URI',
    'http://localhost:5000/api/google/callback',
  ),
  GOOGLE_TOKEN_ENCRYPTION_KEY: optionalEnv('GOOGLE_TOKEN_ENCRYPTION_KEY'),

  RATE_LIMIT_WINDOW_MS: parseInt(
    optionalEnv('RATE_LIMIT_WINDOW_MS', '900000'),
    10,
  ),
  RATE_LIMIT_MAX: parseInt(optionalEnv('RATE_LIMIT_MAX', '20'), 10),

  isDev() {
    return this.NODE_ENV === 'development';
  },
  isProd() {
    return this.NODE_ENV === 'production';
  },
};
