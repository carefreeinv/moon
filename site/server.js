'use strict';

// Load .env from the same directory as this file (site/.env)
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express = require('express');
const path = require('path');
const logger = require('./lib/logger');
const { mountStaticSite } = require('./lib/static-site');
const { baseUrl } = require('./docusaurus.config.js');

const PORT = parseInt(process.env.PORT || '3000', 10);
const startTime = Date.now();
logger.info('Server starting', { port: PORT });

const app = express();

// Trust a single reverse-proxy hop (nginx / Cloudflare) for correct IP logging
app.set('trust proxy', 1);

// ── Request logging middleware ──────────────────────────────────────────────
app.use((req, res, next) => {
  const startMs = Date.now();
  res.on('finish', () => {
    const durationMs = Date.now() - startMs;
    logger.info('HTTP request', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration_ms: durationMs,
      ip: req.ip,
    });
  });
  next();
});

// ── Health / readiness probes ───────────────────────────────────────────────
// For process supervisors and load balancers. They expose nothing beyond
// liveness and uptime.
app.get('/_health', (req, res) => {
  const uptime = Math.round((Date.now() - startTime) / 1000);
  res.json({ status: 'ok', uptime_seconds: uptime });
});

app.get('/_ready', (req, res) => {
  res.json({ ready: true });
});

// Serve the Docusaurus static build under the same base URL it was built for
mountStaticSite(app, path.join(__dirname, 'build'), baseUrl);

app.listen(PORT, () => {
  logger.info('Server started successfully', { port: PORT, uptime_ms: Date.now() - startTime });
});
