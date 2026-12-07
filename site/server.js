'use strict';

// Load .env from the same directory as this file (site/.env)
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express = require('express');
const basicAuth = require('express-basic-auth');
const path = require('path');
const logger = require('./lib/logger');

const PORT = parseInt(process.env.PORT || '3000', 10);
const AUTH_USER = process.env.AUTH_USER;
const AUTH_PASS = process.env.AUTH_PASS;

// ── Validate environment on startup ────────────────────────────────────────
const startTime = Date.now();
const MISSING_VARS = [];
if (!AUTH_USER) MISSING_VARS.push('AUTH_USER');
if (!AUTH_PASS) MISSING_VARS.push('AUTH_PASS');

if (MISSING_VARS.length > 0) {
  logger.error(
    'Missing required environment variables',
    { missing: MISSING_VARS, hint: 'Set in site/.env or environment' }
  );
  process.exit(1);
}

logger.info('Server starting', {
  port: PORT,
  auth_configured: true,
});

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
// Registered before the basic-auth gate on purpose: process supervisors and
// load balancers probe these without credentials. They expose nothing beyond
// liveness and uptime.
app.get('/_health', (req, res) => {
  const uptime = Math.round((Date.now() - startTime) / 1000);
  res.json({ status: 'ok', uptime_seconds: uptime });
});

app.get('/_ready', (req, res) => {
  res.json({ ready: true });
});

// Basic-auth gate — challenge header causes browsers to show a login dialog
app.use(
  basicAuth({
    users: { [AUTH_USER]: AUTH_PASS },
    challenge: true,
    realm: 'Luna Base Alpha',
  })
);

// Serve the Docusaurus static build
const BUILD_DIR = path.join(__dirname, 'build');

app.use(express.static(BUILD_DIR, { index: 'index.html' }));

// Docusaurus generates a static site — all routes map to real HTML files,
// but fall back to index.html for client-side navigation (e.g. /docs/intro).
app.get('*', (_req, res) => {
  res.sendFile(path.join(BUILD_DIR, 'index.html'));
});

app.listen(PORT, () => {
  logger.info('Server started successfully', { port: PORT, uptime_ms: Date.now() - startTime });
});
