'use strict';

const crypto = require('node:crypto');

function routeLabel(req) {
  const routePath = req?.route?.path;
  if (typeof routePath === 'string') {
    return String(req.baseUrl || '') + routePath;
  }
  const pathname = String(req?.path || '/');
  // Avoid putting identifiers, email addresses or other user-provided path
  // segments into routine access logs for unmatched API requests.
  return pathname.startsWith('/api/') ? '/api/*' : pathname.slice(0, 160);
}

function createRequestLogger({
  logger = console.log,
  createId = crypto.randomUUID,
  clock = () => process.hrtime.bigint()
} = {}) {
  return function requestLogger(req, res, next) {
    const requestId = createId();
    const startedAt = clock();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    res.on('finish', () => {
      const pathname = String(req.path || '');
      if (pathname === '/api/health' || pathname.startsWith('/api/health/')) return;

      const statusCode = Number(res.statusCode || 0);
      const elapsed = Number(clock() - startedAt) / 1e6;
      const level = statusCode >= 500 ? 'error' : statusCode >= 400 ? 'warn' : 'info';
      logger(JSON.stringify({
        timestamp: new Date().toISOString(),
        level,
        event: 'http.access',
        requestId,
        method: String(req.method || 'UNKNOWN').slice(0, 12),
        route: routeLabel(req),
        statusCode,
        durationMs: Math.round(Math.max(0, elapsed) * 100) / 100
      }));
    });

    next();
  };
}

module.exports = { createRequestLogger, routeLabel };
