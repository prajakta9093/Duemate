/**
 * logger.js – Simple console logger with timestamps and log levels.
 * In production, swap this out for winston or pino without changing call sites.
 */

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const COLORS = {
  error: '\x1b[31m', // red
  warn: '\x1b[33m',  // yellow
  info: '\x1b[36m',  // cyan
  debug: '\x1b[90m', // grey
  reset: '\x1b[0m',
};

const currentLevel =
  process.env.LOG_LEVEL ||
  (process.env.NODE_ENV === 'production' ? 'info' : 'debug');

function log(level, ...args) {
  if (LEVELS[level] > LEVELS[currentLevel]) return;
  const ts = new Date().toISOString();
  const color = COLORS[level] || '';
  const reset = COLORS.reset;
  console[level === 'error' ? 'error' : 'log'](
    `${color}[${ts}] [${level.toUpperCase()}]${reset}`,
    ...args,
  );
}

export const logger = {
  error: (...args) => log('error', ...args),
  warn: (...args) => log('warn', ...args),
  info: (...args) => log('info', ...args),
  debug: (...args) => log('debug', ...args),
};
