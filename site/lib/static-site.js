'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');

/**
 * Serve a Docusaurus build under its `baseUrl`, the way GitHub Pages does.
 * `/` redirects to the site; anything not in the build is a 404.
 */
function mountStaticSite(app, buildDir, baseUrl) {
  if (baseUrl !== '/') {
    app.get('/', (_req, res) => res.redirect(baseUrl));
  }
  // Pages are built as `name.html`, sometimes beside a `name/` folder, and are
  // linked without the extension.
  app.use(baseUrl, (req, _res, next) => {
    const page = req.path;
    if (
      !page.endsWith('/') &&
      !path.extname(page) &&
      fs.existsSync(path.join(buildDir, `${page}.html`))
    ) {
      req.url = req.url.replace(page, `${page}.html`);
    }
    next();
  });
  app.use(baseUrl, express.static(buildDir, { index: 'index.html' }));
  app.use((_req, res) => {
    res.status(404).sendFile(path.join(buildDir, '404.html'));
  });
}

module.exports = { mountStaticSite };
