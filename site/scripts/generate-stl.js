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
];

// ---------------------------------------------------------------------------
// Load and evaluate a JSCAD CommonJS module via the same sandbox that
// JscadViewer uses in the browser.
// ---------------------------------------------------------------------------
function loadJscad(srcPath) {
  const source = fs.readFileSync(srcPath, 'utf8');
  const fakeModule = { exports: {} };
  // eslint-disable-next-line no-new-func
  new Function('require', 'module', 'exports', source)(
    (name) => {
      if (name === '@jscad/modeling') return jscad;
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
