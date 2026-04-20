'use strict';

// Load .env from the same directory as this file (site/.env)
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express = require('express');
const basicAuth = require('express-basic-auth');
const path = require('path');

const PORT = parseInt(process.env.PORT || '3000', 10);
const AUTH_USER = process.env.AUTH_USER;
const AUTH_PASS = process.env.AUTH_PASS;

if (!AUTH_USER || !AUTH_PASS) {
  console.error('ERROR: AUTH_USER and AUTH_PASS must be set in the environment or site/.env');
  process.exit(1);
}

const app = express();

// Trust a single reverse-proxy hop (nginx / Cloudflare) for correct IP logging
app.set('trust proxy', 1);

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
  console.log(`Luna Base Alpha running on http://localhost:${PORT}`);
});
