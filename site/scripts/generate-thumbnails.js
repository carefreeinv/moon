#!/usr/bin/env node
/**
 * generate-thumbnails.js
 *
 * Generates isometric SVG thumbnails from JSCAD sources before each Docusaurus
 * build.  Hooked via "prebuild" in site/package.json (runs after generate-stl.js).
 *
 * Thumbnails are written to site/static/img/thumbnails/ and committed to git.
 * If a thumbnail already exists on disk it is skipped — delete it manually to
 * force a re-render.
 *
 * To add a new model: append an entry to MANIFEST below.
 * src is relative to site/static/models/; out is the output SVG filename.
 */

'use strict';

const fs   = require('fs');
const path = require('path');

const jscad = require('@jscad/modeling');

const MODELS_DIR    = path.join(__dirname, '../static/models');
const THUMBNAIL_DIR = path.join(__dirname, '../static/img/thumbnails');

// ---------------------------------------------------------------------------
// Manifest — one entry per thumbnail to generate.
// params must match the parameter names in the model's getParameterDefinitions().
// ---------------------------------------------------------------------------
const MANIFEST = [
  {
    src:    'starhome.jscad.js',
    out:    'starhome.svg',
    params: { mode: 'surface', noGround: true },
  },
  {
    src:    'starboost.jscad.js',
    out:    'starboost.svg',
    params: { mode: 'solo' },
  },
  {
    src:    'startower.jscad.js',
    out:    'startower.svg',
    params: { mode: 'moon', drillsDeployed: true },
  },
  // --- Batch 1 (starcafe, staroffice, starstudio) ---
  {
    src:    'starcafe.jscad.js',
    out:    'starcafe.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'staroffice.jscad.js',
    out:    'staroffice.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starstudio.jscad.js',
    out:    'starstudio.svg',
    params: { mode: 'exterior' },
  },
  // --- Batch 2 (stargym, startheater, stargarden, starhospital, starlab) ---
  {
    src:    'stargym.jscad.js',
    out:    'stargym.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'startheater.jscad.js',
    out:    'startheater.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'stargarden.jscad.js',
    out:    'stargarden.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starhospital.jscad.js',
    out:    'starhospital.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starlab.jscad.js',
    out:    'starlab.svg',
    params: { mode: 'exterior' },
  },
  // --- Batch 3 (starbano, starworkshop, stardata, starcare) ---
  {
    src:    'starbano.jscad.js',
    out:    'starbano.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starworkshop.jscad.js',
    out:    'starworkshop.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'stardata.jscad.js',
    out:    'stardata.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starcare.jscad.js',
    out:    'starcare.svg',
    params: { mode: 'exterior' },
  },
  // --- Batch 4 (starwash, starlox, starquiver) ---
  {
    src:    'starwash.jscad.js',
    out:    'starwash.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starlox.jscad.js',
    out:    'starlox.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starquiver.jscad.js',
    out:    'starquiver.svg',
    params: { mode: 'exterior' },
  },
  // --- Batch 5 (starbay, starpower, stardozer, starwater, starevac) ---
  {
    src:    'starbay.jscad.js',
    out:    'starbay.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starpower.jscad.js',
    out:    'starpower.svg',
    params: { mode: 'deployed' },
  },
  {
    src:    'stardozer.jscad.js',
    out:    'stardozer.svg',
    params: { mode: 'surface' },
  },
  {
    src:    'starwater.jscad.js',
    out:    'starwater.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starevac.jscad.js',
    out:    'starevac.svg',
    params: { mode: 'standby' },
  },
  // --- Batch 6 (stargarage, starox, starmethane, starguard, starcrete) ---
  {
    src:    'stargarage.jscad.js',
    out:    'stargarage.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starox.jscad.js',
    out:    'starox.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starmethane.jscad.js',
    out:    'starmethane.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starguard.jscad.js',
    out:    'starguard.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starcrete.jscad.js',
    out:    'starcrete.svg',
    params: { mode: 'surface' },
  },
  // --- Batch 7 (15 remaining modules) ---
  {
    src:    'starfusion.jscad.js',
    out:    'starfusion.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'stargov.jscad.js',
    out:    'stargov.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starmail.jscad.js',
    out:    'starmail.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starpotash.jscad.js',
    out:    'starpotash.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starburrow.jscad.js',
    out:    'starburrow.svg',
    params: { mode: 'surface' },
  },
  {
    src:    'stardig.jscad.js',
    out:    'stardig.svg',
    params: { mode: 'operating' },
  },
  {
    src:    'starheater.jscad.js',
    out:    'starheater.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starhelium.jscad.js',
    out:    'starhelium.svg',
    params: { mode: 'operating' },
  },
  {
    src:    'starhopper.jscad.js',
    out:    'starhopper.svg',
    params: { mode: 'landed' },
  },
  {
    src:    'starmirror.jscad.js',
    out:    'starmirror.svg',
    params: { mode: 'deployed' },
  },
  {
    src:    'starpiles.jscad.js',
    out:    'starpiles.svg',
    params: { mode: 'anchored' },
  },
  {
    src:    'starscrew.jscad.js',
    out:    'starscrew.svg',
    params: { mode: 'anchored' },
  },
  {
    src:    'startent.jscad.js',
    out:    'startent.svg',
    params: { mode: 'deployed' },
  },
  {
    src:    'startrack.jscad.js',
    out:    'startrack.svg',
    params: { mode: 'deployed' },
  },
  {
    src:    'startruck.jscad.js',
    out:    'startruck.svg',
    params: {},
  },
  // --- Modules whose catalogue tile had no thumbnail ---
  {
    src:    'startube.jscad.js',
    out:    'startube.svg',
    params: { mode: 'standard' },
  },
  {
    src:    'starspin.jscad.js',
    out:    'starspin.svg',
    params: { mode: 'deployed' },
  },
  {
    src:    'starcommons.jscad.js',
    out:    'starcommons.svg',
    params: { mode: 'exterior' },
  },
  {
    src:    'starmom.jscad.js',
    out:    'starmom.svg',
    params: { mode: 'surface' },
  },
  {
    src:    'starschool.jscad.js',
    out:    'starschool.svg',
    params: { mode: 'docked' },
  },
  {
    src:    'starvault.jscad.js',
    out:    'starvault.svg',
    params: { mode: 'campus' },
  },
];

// ---------------------------------------------------------------------------
// Load and evaluate a JSCAD CommonJS module via the same sandbox that
// JscadViewer uses in the browser.
// ---------------------------------------------------------------------------
let starlibCache = null;
function loadJscad(srcPath) {
  const source     = fs.readFileSync(srcPath, 'utf8');
  const fakeModule = { exports: {} };
  // eslint-disable-next-line no-new-func
  new Function('require', 'module', 'exports', source)(
    (name) => {
      if (name === '@jscad/modeling') return jscad;
      // Shared parts library — evaluated once via the same sandbox
      if (name === 'starlib' || name === './starlib.jscad.js') {
        if (!starlibCache) starlibCache = loadJscad(path.join(MODELS_DIR, 'starlib.jscad.js'));
        return starlibCache;
      }
      throw new Error(`generate-thumbnails: unknown module "${name}" in ${path.basename(srcPath)}`);
    },
    fakeModule,
    fakeModule.exports,
  );
  return fakeModule.exports;
}

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------

/** Recursively flatten the main() result into a flat array of geom3 objects. */
function collectGeometries(result) {
  const out = [];
  function walk(item) {
    if (Array.isArray(item)) { item.forEach(walk); return; }
    // geom3 objects carry an internal 'polygons' array
    if (item && typeof item === 'object' && item.polygons !== undefined) {
      out.push(item);
    }
  }
  walk(result);
  return out;
}

// ---------------------------------------------------------------------------
// Math helpers
// ---------------------------------------------------------------------------
function sub3([ax, ay, az], [bx, by, bz]) { return [ax - bx, ay - by, az - bz]; }
function cross3([ax, ay, az], [bx, by, bz]) {
  return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
}
function dot3([ax, ay, az], [bx, by, bz]) { return ax * bx + ay * by + az * bz; }
function norm3(v) {
  const m = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
  return m > 1e-10 ? [v[0] / m, v[1] / m, v[2] / m] : [0, 0, 1];
}

// ---------------------------------------------------------------------------
// Isometric projection (Z-up coordinate system, view from front-right-above)
//   sx = (x − y) × cos(30°)
//   sy = −(z + (x + y) × sin(30°))   [negated so +Z goes up on screen]
// ---------------------------------------------------------------------------
const ISO_COS = Math.cos(Math.PI / 6);
const ISO_SIN = Math.sin(Math.PI / 6);

function projectISO([x, y, z]) {
  return [
    (x - y) * ISO_COS,
    -(z + (x + y) * ISO_SIN),
  ];
}

// Painter's-algorithm depth: dot(centroid, [1,−1,1]) — smaller = farther = draw first.
function isoDepth([x, y, z]) { return x - y + z; }

// ---------------------------------------------------------------------------
// Lighting
// ---------------------------------------------------------------------------
const LIGHT_DIR = norm3([0.6, -0.4, 1.0]);
const AMBIENT   = 0.20;

/** Default geometry colour (matches JscadViewer's 0xb0b8c8). */
const DEFAULT_COLOR = [0xb0 / 255, 0xb8 / 255, 0xc8 / 255, 1.0];

/**
 * Returns a CSS hex colour for a face given its vertex list and the geom color.
 * Uses two-sided lighting (abs of dot product) so back-faces still look reasonable.
 */
function shadeHex(geomColor, verts) {
  const [r, g, b] = geomColor || DEFAULT_COLOR;
  const n = norm3(cross3(sub3(verts[1], verts[0]), sub3(verts[2], verts[0])));
  const diffuse = Math.abs(dot3(n, LIGHT_DIR));
  const s = AMBIENT + (1 - AMBIENT) * diffuse;
  const ch = (v) => Math.round(Math.min(255, v * s * 255)).toString(16).padStart(2, '0');
  return `#${ch(r)}${ch(g)}${ch(b)}`;
}

// ---------------------------------------------------------------------------
// SVG generation
// ---------------------------------------------------------------------------
const SVG_W   = 400;
const SVG_H   = 300;
const PADDING = 14;

function generateSVG(geometries) {
  // 1. Collect all polygons with depth and color.
  const polys = [];
  for (const geom of geometries) {
    const color = geom.color || null;
    let faces;
    try {
      faces = jscad.geometries.geom3.toPolygons(geom);
    } catch (_) {
      continue;
    }
    for (const face of faces) {
      const verts = face.vertices;
      if (!verts || verts.length < 3) continue;
      const cx = verts.reduce((s, v) => s + v[0], 0) / verts.length;
      const cy = verts.reduce((s, v) => s + v[1], 0) / verts.length;
      const cz = verts.reduce((s, v) => s + v[2], 0) / verts.length;
      polys.push({ verts, color, depth: isoDepth([cx, cy, cz]) });
    }
  }
  if (!polys.length) return null;

  // 2. Painter's sort: smallest depth (farthest) first.
  polys.sort((a, b) => a.depth - b.depth);

  // 3. Project all vertices and fit to viewport.
  const allPts = polys.flatMap((p) => p.verts.map(projectISO));
  const minX   = Math.min(...allPts.map((p) => p[0]));
  const maxX   = Math.max(...allPts.map((p) => p[0]));
  const minY   = Math.min(...allPts.map((p) => p[1]));
  const maxY   = Math.max(...allPts.map((p) => p[1]));
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;
  const usableW = SVG_W - 2 * PADDING;
  const usableH = SVG_H - 2 * PADDING;
  const scale   = Math.min(usableW / rangeX, usableH / rangeY);
  const offX    = PADDING + (usableW - rangeX * scale) / 2 - minX * scale;
  const offY    = PADDING + (usableH - rangeY * scale) / 2 - minY * scale;

  function toScreen([x, y, z]) {
    const [sx, sy] = projectISO([x, y, z]);
    return `${(sx * scale + offX).toFixed(1)},${(sy * scale + offY).toFixed(1)}`;
  }

  // 4. Emit SVG.
  const lines = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SVG_W}" height="${SVG_H}" viewBox="0 0 ${SVG_W} ${SVG_H}">`,
    `  <rect width="${SVG_W}" height="${SVG_H}" fill="#0a0a18"/>`,
  ];
  for (const { verts, color, depth: _d } of polys) {
    const fill = shadeHex(color, verts);
    const pts  = verts.map(toScreen).join(' ');
    lines.push(`  <polygon points="${pts}" fill="${fill}"/>`);
  }
  lines.push('</svg>');
  return lines.join('\n') + '\n';
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
console.log('generate-thumbnails: building SVG thumbnails…');

fs.mkdirSync(THUMBNAIL_DIR, { recursive: true });

for (const entry of MANIFEST) {
  const srcPath = path.join(MODELS_DIR, entry.src);
  const outPath = path.join(THUMBNAIL_DIR, entry.out);

  if (fs.existsSync(outPath)) {
    console.log(`  ${entry.out}: skipped (already exists)`);
    continue;
  }

  process.stdout.write(`  ${entry.out}… `);

  const { main } = loadJscad(srcPath);
  const result   = main(entry.params);
  const geoms    = collectGeometries(Array.isArray(result) ? result : [result]);

  const svg = generateSVG(geoms);
  if (!svg) {
    console.log('no geometry — skipped');
    continue;
  }

  fs.writeFileSync(outPath, svg, 'utf8');
  const kb = (Buffer.byteLength(svg) / 1024).toFixed(1);
  console.log(`${kb} KB`);
}

console.log('generate-thumbnails: done.');
