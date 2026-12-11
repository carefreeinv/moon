#!/usr/bin/env node
/**
 * generate-stl.js
 *
 * Generates binary STL files from JSCAD sources before each Docusaurus build.
 * Hooked via "prebuild" in site/package.json.
 *
 * To add a new model/variant: append an entry to MANIFEST below.
 * The src path is relative to site/static/models/.
 * The out path is written to the same directory.
 */

'use strict';

const fs   = require('fs');
const path = require('path');

const jscad          = require('@jscad/modeling');
const stlSerializer  = require('@jscad/stl-serializer');

const MODELS_DIR = path.join(__dirname, '../static/models');

// ---------------------------------------------------------------------------
// Manifest — one entry per STL variant to generate.
// params must match the parameter names in getParameterDefinitions().
// ---------------------------------------------------------------------------
const MANIFEST = [
  {
    src:    'startower.jscad.js',
    out:    'tower-moon-deployed.stl',
    params: { mode: 'moon', drillsDeployed: true },
  },
  {
    src:    'startower.jscad.js',
    out:    'tower-moon-stowed.stl',
    params: { mode: 'moon', drillsDeployed: false },
  },
  {
    src:    'startower.jscad.js',
    out:    'tower-starboost.stl',
    params: { mode: 'starboost', drillsDeployed: false },
  },
  // Starhome — two in-game variants (no ground disk; terrain is provided by the scene)
  {
    src:    'starhome.jscad.js',
    out:    'starhome-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'starhome.jscad.js',
    out:    'starhome-surface.stl',
    params: { mode: 'surface', noGround: true },
  },
  // Starnose stage on its own — the game flies it away after touchdown
  {
    src:    'starnose.jscad.js',
    out:    'starnose-stage.stl',
    params: { mode: 'descent' },
  },
  // Starcafe
  {
    src:    'starcafe.jscad.js',
    out:    'starcafe-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'starcafe.jscad.js',
    out:    'starcafe-descent.stl',
    params: { mode: 'descent' },
  },
  // Staroffice
  {
    src:    'staroffice.jscad.js',
    out:    'staroffice-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'staroffice.jscad.js',
    out:    'staroffice-descent.stl',
    params: { mode: 'descent' },
  },
  // Starstudio
  {
    src:    'starstudio.jscad.js',
    out:    'starstudio-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'starstudio.jscad.js',
    out:    'starstudio-descent.stl',
    params: { mode: 'descent' },
  },
  // --- Batch 2 ---
  {
    src:    'stargym.jscad.js',
    out:    'stargym-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'stargym.jscad.js',
    out:    'stargym-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'startheater.jscad.js',
    out:    'startheater-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'startheater.jscad.js',
    out:    'startheater-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'stargarden.jscad.js',
    out:    'stargarden-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'stargarden.jscad.js',
    out:    'stargarden-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'starhospital.jscad.js',
    out:    'starhospital-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'starhospital.jscad.js',
    out:    'starhospital-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'starlab.jscad.js',
    out:    'starlab-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'starlab.jscad.js',
    out:    'starlab-descent.stl',
    params: { mode: 'descent' },
  },
  // --- Batch 3 (starbano, starworkshop, stardata, starcare) ---
  {
    src:    'starbano.jscad.js',
    out:    'starbano-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'starbano.jscad.js',
    out:    'starbano-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'starworkshop.jscad.js',
    out:    'starworkshop-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'starworkshop.jscad.js',
    out:    'starworkshop-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'stardata.jscad.js',
    out:    'stardata-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'stardata.jscad.js',
    out:    'stardata-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'starcare.jscad.js',
    out:    'starcare-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'starcare.jscad.js',
    out:    'starcare-descent.stl',
    params: { mode: 'descent' },
  },
  // --- Batch 4 (starwash, starlox, starquiver) ---
  {
    src:    'starwash.jscad.js',
    out:    'starwash-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'starwash.jscad.js',
    out:    'starwash-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'starlox.jscad.js',
    out:    'starlox-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'starlox.jscad.js',
    out:    'starlox-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'starquiver.jscad.js',
    out:    'starquiver-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'starquiver.jscad.js',
    out:    'starquiver-descent.stl',
    params: { mode: 'descent' },
  },
  // --- Batch 5 (new modules: starcannon, starnose, starvault, starforge, starspin, starcarousel) ---
  {
    src:    'starcannon.jscad.js',
    out:    'starcannon-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'starcannon.jscad.js',
    out:    'starcannon-payload.stl',
    params: { mode: 'payload' },
  },
  {
    src:    'starnose.jscad.js',
    out:    'starnose-stacked.stl',
    params: { mode: 'stacked' },
  },
  {
    src:    'starnose.jscad.js',
    out:    'starnose-surface.stl',
    params: { mode: 'surface' },
  },
  {
    src:    'starnose.jscad.js',
    out:    'starnose-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'starvault.jscad.js',
    out:    'starvault-campus.stl',
    params: { mode: 'campus' },
  },
  {
    src:    'starvault.jscad.js',
    out:    'starvault-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'starforge.jscad.js',
    out:    'starforge-exterior.stl',
    params: { mode: 'exterior' },
  },
  {
    src:    'starforge.jscad.js',
    out:    'starforge-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'starspin.jscad.js',
    out:    'starspin-deployed.stl',
    params: { mode: 'deployed' },
  },
  {
    src:    'starspin.jscad.js',
    out:    'starspin-descent.stl',
    params: { mode: 'descent' },
  },
  {
    src:    'starcarousel.jscad.js',
    out:    'starcarousel-operating.stl',
    params: { mode: 'operating' },
  },
  {
    src:    'starcarousel.jscad.js',
    out:    'starcarousel-landed.stl',
    params: { mode: 'landed' },
  },
];

// ---------------------------------------------------------------------------
// Load and evaluate a JSCAD CommonJS module via the same sandbox that
// JscadViewer uses in the browser.
// ---------------------------------------------------------------------------
let starlibCache = null;
function loadJscad(srcPath) {
  const source = fs.readFileSync(srcPath, 'utf8');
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
      throw new Error(`generate-stl: unknown module "${name}" in ${path.basename(srcPath)}`);
    },
    fakeModule,
    fakeModule.exports,
  );
  return fakeModule.exports;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
console.log('generate-stl: building STL assets…');

for (const entry of MANIFEST) {
  const srcPath = path.join(MODELS_DIR, entry.src);
  const outPath = path.join(MODELS_DIR, entry.out);

  process.stdout.write(`  ${entry.out}… `);

  const { main } = loadJscad(srcPath);
  const result   = main(entry.params);

  const geometries = Array.isArray(result) ? result : [result];
  const rawData    = stlSerializer.serialize({ binary: true }, ...geometries);

  const buffers = rawData.map((chunk) => {
    if (Buffer.isBuffer(chunk))         return chunk;
    if (chunk instanceof Uint8Array)    return Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength);
    if (chunk instanceof ArrayBuffer)   return Buffer.from(chunk);
    return Buffer.from(chunk);
  });

  fs.writeFileSync(outPath, Buffer.concat(buffers));

  const kb = Math.round(fs.statSync(outPath).size / 1024);
  console.log(`${kb} KB`);
}

console.log('generate-stl: done.');
