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
  xai_api_configured: !!process.env.XAI_API_KEY,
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

// ── Health check endpoint ───────────────────────────────────────────────────
app.get('/_health', (req, res) => {
  const uptime = Math.round((Date.now() - startTime) / 1000);
  res.json({
    status: 'ok',
    uptime_seconds: uptime,
    memory_mb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
  });
});

// ── Readiness endpoint (for orchestrators) ──────────────────────────────────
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

// Rate limiting for image generation endpoint (simple in-memory)
const REQUEST_COUNTS = new Map(); // { ip: { count, resetTime } }
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 10; // max 10 requests per minute per IP

// Sweep expired entries so the map doesn't grow unboundedly — entries are
// otherwise only replaced when the same IP returns after its window expires.
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of REQUEST_COUNTS) {
    if (now >= data.resetTime) REQUEST_COUNTS.delete(ip);
  }
}, RATE_LIMIT_WINDOW).unref();

function checkRateLimit(ip) {
  const now = Date.now();
  let data = REQUEST_COUNTS.get(ip);

  if (!data || now >= data.resetTime) {
    // New window or expired
    REQUEST_COUNTS.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  // Same window
  if (data.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }

  data.count++;
  return true;
}

// Serve the Docusaurus static build
const BUILD_DIR = path.join(__dirname, 'build');

// Parse JSON request bodies (used by POST /api/imagine)
app.use(express.json({ limit: '4mb' }));

// ── Grok Imagine proxy ──────────────────────────────────────────────────────
// Keeps the XAI_API_KEY server-side; the browser only sends the canvas snapshot.
// Disabled until the client-side trigger is wired up — set IMAGINE_ENABLED=true
// in site/.env to re-enable.
const IMAGINE_ENABLED = process.env.IMAGINE_ENABLED === 'true';

const ALLOWED_ASPECT_RATIOS = new Set([
  '1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3', '2:1', '1:2', 'auto',
]);

app.post('/api/imagine', async (req, res) => {
  if (!IMAGINE_ENABLED) {
    return res.status(503).json({ error: 'Image generation is currently disabled' });
  }

  const ip = req.ip;

  // Rate limit check
  if (!checkRateLimit(ip)) {
    logger.warn('Rate limit exceeded', { ip });
    return res.status(429).json({ error: 'Too many requests. Max 10 per minute.' });
  }

  const XAI_API_KEY = process.env.XAI_API_KEY;
  if (!XAI_API_KEY) {
    return res.status(503).json({ error: 'Image generation not configured (XAI_API_KEY missing)' });
  }

  const { snapshot, prompt, aspect_ratio } = req.body ?? {};

  // ── Input validation ────────────────────────────────────────────────────
  if (typeof snapshot !== 'string' || !snapshot.startsWith('data:image/')) {
    logger.warn('Invalid snapshot input', { ip, has_snapshot: !!snapshot });
    return res.status(400).json({ error: 'Invalid snapshot: must be a data: image URI' });
  }
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 500) {
    logger.warn('Invalid prompt input', { ip, prompt_length: prompt?.length });
    return res.status(400).json({ error: 'Invalid prompt: must be a non-empty string ≤ 500 chars' });
  }
  if (aspect_ratio !== undefined && !ALLOWED_ASPECT_RATIOS.has(aspect_ratio)) {
    logger.warn('Invalid aspect_ratio', { ip, aspect_ratio });
    return res.status(400).json({ error: 'Invalid aspect_ratio value' });
  }

  // ── Call xAI image edits endpoint ───────────────────────────────────────
  // The /v1/images/edits endpoint accepts data: URIs directly in image.url —
  // no file upload step is needed. Passing the snapshot as a data URI is the
  // canonical approach and ensures Grok actually uses the reference image.
  // TODO(re-enable): verify model ID against xAI docs before turning this on.
  // 'grok-imagine-image' was not a valid model; 'grok-2-image' is xAI's
  // published image model, but confirm it is accepted by /v1/images/edits.
  const XAI_MODEL = 'grok-2-image';
  const xaiBody = {
    model:  XAI_MODEL,
    prompt: prompt.trim(),
    image:  { url: snapshot, type: 'image_url' },
  };

  logger.debug('Calling xAI API', { prompt_length: prompt.length, model: XAI_MODEL });

  try {
    const xaiRes  = await fetch('https://api.x.ai/v1/images/edits', {
      method:  'POST',
      headers: { 'Authorization': `Bearer ${XAI_API_KEY}`, 'Content-Type': 'application/json' },
      body:    JSON.stringify(xaiBody),
    });

    const xaiData = await xaiRes.json();

    if (!xaiRes.ok) {
      const msg = xaiData?.error?.message ?? xaiData?.error ?? `xAI HTTP ${xaiRes.status}`;
      logger.warn('xAI API returned error', { status: xaiRes.status, error: String(msg) });
      return res.status(502).json({ error: String(msg) });
    }

    const item = xaiData?.data?.[0];
    if (!item) {
      logger.warn('xAI API returned no image data', { response_data: xaiData });
      return res.status(502).json({ error: 'xAI returned no image data' });
    }

    // Prefer inline base64; fall back to downloading the temporary URL server-side
    if (item.b64_json) {
      logger.debug('xAI returned inline base64');
      return res.json({ image: `data:image/jpeg;base64,${item.b64_json}` });
    }

    if (item.url) {
      logger.debug('xAI returned URL, downloading');
      const imgRes = await fetch(item.url);
      if (!imgRes.ok) {
        logger.warn('Image URL download failed', { status: imgRes.status });
        return res.status(502).json({ error: `Image download failed (HTTP ${imgRes.status})` });
      }
      const buf    = await imgRes.arrayBuffer();
      const b64    = Buffer.from(buf).toString('base64');
      const ct     = imgRes.headers.get('content-type') ?? 'image/jpeg';
      const mime   = ct.startsWith('image/') ? ct : 'image/jpeg';
      return res.json({ image: `data:${mime};base64,${b64}` });
    }

    logger.warn('xAI response had no usable image format');
    return res.status(502).json({ error: 'xAI returned neither b64_json nor url' });
  } catch (err) {
    logger.error('xAI API request failed', { error: err.message });
    return res.status(502).json({ error: err.message });
  }
});

app.use(express.static(BUILD_DIR, { index: 'index.html' }));

// Docusaurus generates a static site — all routes map to real HTML files,
// but fall back to index.html for client-side navigation (e.g. /docs/intro).
app.get('*', (_req, res) => {
  res.sendFile(path.join(BUILD_DIR, 'index.html'));
});

app.listen(PORT, () => {
  logger.info('Server started successfully', { port: PORT, uptime_ms: Date.now() - startTime });
});
