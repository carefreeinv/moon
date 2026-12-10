#!/usr/bin/env node
/**
 * build-images.js — regenerate committed module artwork, missing-only.
 *
 * Runs the existing generators in dependency order:
 *   1. generate-thumbnails.js   isometric SVGs   (skips files that exist)
 *   2. generate-textures.js     UV-wrap SVGs     (skips files that exist)
 *   3. generate-grok-renders.js photoreal JPEGs  (hash cache in .cache.json;
 *                                                paid, asks first; skipped
 *                                                without XAI_API_KEY)
 *
 * This is a local contributor tool. Neither the site build nor CI runs it,
 * and the public site never calls an image API at request time: the outputs
 * are committed to git and served as static files.
 *
 * Usage: npm --prefix site run build-images [-- --help]
 */

'use strict';

const { spawnSync } = require('child_process');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../.env') });

const STEPS = [
  { script: 'generate-thumbnails.js', what: 'SVG thumbnails  → static/img/thumbnails/' },
  { script: 'generate-textures.js', what: 'SVG textures    → static/img/textures/' },
  { script: 'generate-grok-renders.js', what: 'Grok renders    → static/img/grok-renders/ (paid; needs XAI_API_KEY)' },
];

const HELP = `build-images — regenerate committed module artwork (missing-only)

Steps, in order:
${STEPS.map((s, i) => `  ${i + 1}. ${s.what}`).join('\n')}

Missing-only: thumbnails and textures that already exist are skipped (delete a
file to force it). Renders are made only when the JPEG is missing or its
prompt, model or camera changed (static/img/grok-renders/.cache.json), and only
after you confirm. To remake chosen pages, use the regenerate-images script.

Without XAI_API_KEY (env or site/.env) the paid render step is skipped and the
run still succeeds.

Afterwards, commit the new/changed files under site/static/img/ — including
grok-renders/.cache.json — so builds never need the key.
`;

function main() {
  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    process.stdout.write(HELP);
    return 0;
  }

  if (!process.env.XAI_API_KEY) {
    console.log('build-images: XAI_API_KEY not set — the paid render step will be skipped.');
  }

  for (const { script } of STEPS) {
    console.log(`build-images: running ${script}`);
    const result = spawnSync(process.execPath, [path.join(__dirname, script)], { stdio: 'inherit' });
    if (result.status !== 0) {
      console.error(`build-images: ${script} failed (exit ${result.status}); stopping.`);
      return result.status || 1;
    }
  }

  console.log('build-images: done. Review `git status site/static/img` and commit new artwork + .cache.json.');
  return 0;
}

process.exit(main());
