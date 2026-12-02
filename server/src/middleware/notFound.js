/**
 * notFound.js – Catch-all handler for unmatched routes.
 * Returns a 404 JSON response in the same envelope as errorHandler.
 */
export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: [${req.method}] ${req.originalUrl}`,
  });
}
