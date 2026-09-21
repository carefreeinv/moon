#!/usr/bin/env node
/**
 * generate-grok-renders.js
 *
 * Calls the xAI Grok image-edits API to produce photorealistic exterior renders
 * for each module that has an SVG thumbnail.  Renders are saved as JPEGs to
 * site/static/img/grok-renders/ and served as static assets.
 *
 * Hooked via "prebuild" in site/package.json (runs after generate-thumbnails.js).
 *
 * Caching behaviour:
 *   - Hash-based: regenerates only if source SVG or prompt has changed
 *   - Delete the JPEG file to force re-generation on next build.
 *   - If XAI_API_KEY is absent the script exits 0 silently.
 *
 * Performance:
 *   - Bounded concurrency (5 concurrent API calls by default)
 *   - Exponential backoff on rate-limit / transient errors
 *   - Retry up to 3 times per request
 *
 * No external dependencies — PNG encoding is implemented in pure Node.js using
 * the built-in `zlib` module, so the SVG thumbnail can be rasterised and passed
 * as a reference image to the API without requiring `sharp` or `canvas`.
 */

'use strict';

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const fs   = require('fs');
const path = require('path');
const zlib = require('zlib');
const { hashFile, hashString, loadCacheIndex, saveCacheIndex, shouldRegenerate, runWithConcurrency, summarizeResults } = require('./lib/asset-manager');

const XAI_API_KEY = process.env.XAI_API_KEY;
const RENDERS_DIR = path.join(__dirname, '../static/img/grok-renders');
const THUMBS_DIR  = path.join(__dirname, '../static/img/thumbnails');

// ---------------------------------------------------------------------------
// Modules to render — must have an SVG thumbnail already generated.
// prompt: passed directly to Grok; kept under 490 chars.
//
// ALL habitat/service modules share the same Starship-derived physical language:
//   • smooth polished stainless steel cylinder, 9 m diameter, conical nosecone
//   • NO landing legs, NO struts, NO tripods of any kind — hull base rests directly on regolith
//   • 9 m wide and squat: inherently stable on its base rim, legs are physically unnecessary
//   • hull silhouette must remain UNCHANGED — do not add any geometry not in the reference image
//   • NO solar panels, NO protruding boxes, NO external wire bundles
//   • only flush-recessed hatches and small circular portholes break the hull
//   • aerodynamic — launches inside a Starship fairing, so the hull must be clean
// ---------------------------------------------------------------------------

// Shared base: instruct Grok to faithfully render the reference shape,
// NOT to invent or embellish it.  Scale comparisons are explicit so Grok
// renders the astronaut and rover as tiny figures beside a massive module.
const BASE =
  'Render the exact module shape from the reference image as photorealistic ' +
  'stainless steel on the moon. ' +
  'No added features — silhouette must match the reference exactly. ' +
  'SCALE: base is 9 m diameter (18× wider than a human shoulder); ' +
  'module is 20 m tall (11× human height). ' +
  'Render a tiny EVA-suited astronaut and Apollo lunar rover ' +
  'standing dwarfed beside the base. ';

// Shared tail
const TAIL = 'Hard directional sunlight, lunar regolith, Earthrise, cinematic.';

const MANIFEST = [
  {
    id:     'starbano',
    prompt: BASE + 'Restroom and waste-processing module. ' + TAIL,
  },
  {
    id:     'starcafe',
    prompt: BASE + 'Galley and dining module. ' + TAIL,
  },
  {
    id:     'starcare',
    prompt: BASE + 'Personal care module. ' + TAIL,
  },
  {
    id:     'stardata',
    prompt: BASE + 'IT and communications module. ' + TAIL,
  },
  {
    id:     'stargarden',
    prompt: BASE + 'Greenhouse and horticulture module. ' + TAIL,
  },
  {
    id:     'stargym',
    prompt: BASE + 'Fitness and exercise module. ' + TAIL,
  },
  {
    id:     'starhome',
    prompt: BASE + 'Crew habitat module. ' + TAIL,
  },
  {
    id:     'starhospital',
    prompt: BASE + 'Medical module. ' + TAIL,
  },
  {
    id:     'starlox',
    prompt: BASE + 'Cryogenic liquid oxygen plant module. ' + TAIL,
  },
  {
    id:     'staroffice',
    prompt: BASE + 'Command and control module. ' + TAIL,
  },
  {
    id:     'starquiver',
    prompt: BASE + 'Cargo delivery module. ' + TAIL,
  },
  {
    id:     'startower',
    // Tower is its own structure — not a cylinder module; keep bespoke prompt
    prompt: 'Render the exact lattice tower shape from the reference image as ' +
      'photorealistic galvanized steel on the moon. ' +
      'No added features — silhouette must match the reference exactly. ' +
      'Tower is 20 m tall (11× human height). ' +
      'Render a tiny EVA-suited astronaut and Apollo lunar rover ' +
      'dwarfed at the base. ' +
      'Hard directional sunlight, lunar regolith, Earthrise, cinematic.',
  },
  {
    id:     'starworkshop',
    prompt: BASE + 'Fabrication workshop module. ' + TAIL,
  },
  // --- Batch 5 (starbay, starpower, stardozer, starwater, starevac) ---
  {
    id:     'starbay',
    prompt: BASE + 'Pressurised airlock and EVA suit staging module. ' + TAIL,
  },
  {
    id:     'starpower',
    // Hub-and-spokes solar array — different silhouette to most cylinder modules
    prompt: 'Render the exact hub-and-spokes solar array shape from the reference image as ' +
      'photorealistic anodised aluminium and black photovoltaic panels on the moon. ' +
      'No added features — silhouette must match the reference exactly. ' +
      'The central hub is 3 m diameter; six arms each carry a 15 m panel string. ' +
      'Render a tiny EVA-suited astronaut dwarfed beside the array. ' +
      'Hard directional sunlight, lunar regolith, Earthrise, cinematic.',
  },
  {
    id:     'stardozer',
    // Wheeled bulldozer — not a cylinder
    prompt: 'Render the exact wheeled lunar bulldozer shape from the reference image as ' +
      'photorealistic brushed aluminium and yellow steel on the moon. ' +
      'No added features — silhouette must match the reference exactly. ' +
      'Machine is ~8 m long (twice a human height); blade is deployed forward. ' +
      'Render a tiny EVA-suited astronaut standing beside it. ' +
      'Hard directional sunlight, lunar regolith, Earthrise, cinematic.',
  },
  {
    id:     'starwater',
    prompt: BASE + 'Water treatment and quality assurance module. ' + TAIL,
  },
  {
    id:     'starevac',
    // Dragon capsule on cradle — unique silhouette
    prompt: 'Render the exact Dragon capsule and launch cradle shape from the reference image as ' +
      'photorealistic white and black CFRP on the moon. ' +
      'No added features — silhouette must match the reference exactly. ' +
      'Capsule is ~4 m diameter; cradle is ~6 m tall. ' +
      'Render a tiny EVA-suited astronaut dwarfed beside it. ' +
      'Hard directional sunlight, lunar regolith, Earthrise, cinematic.',
  },
  // --- Batch 6 (stargarage, starox, starmethane, starguard, starcrete) ---
  {
    id:     'stargarage',
    prompt: BASE + 'Pressurised vehicle and drone maintenance bay module. ' + TAIL,
  },
  {
    id:     'starox',
    prompt: BASE + 'Water electrolysis and oxygen-hydrogen gas separation module. ' + TAIL,
  },
  {
    id:     'starmethane',
    prompt: BASE + 'Sabatier methane synthesis and liquefaction module. ' + TAIL,
  },
  {
    id:     'starguard',
    prompt: BASE + 'Security and safety operations module with sensor mast and radar dish. ' + TAIL,
  },
  {
    id:     'starcrete',
    // Tracked vehicle — not a cylinder
    prompt: 'Render the exact tracked concrete production plant shape from the reference image as ' +
      'photorealistic industrial grey steel on the moon. ' +
      'No added features — silhouette must match the reference exactly. ' +
      'Machine is ~10 m long (three times a human height); tracks deployed, mixing drum visible. ' +
      'Render a tiny EVA-suited astronaut standing beside it. ' +
      'Hard directional sunlight, lunar regolith, Earthrise, cinematic.',
  },
];

// ---------------------------------------------------------------------------
// Pure-JS PNG encoder using built-in zlib
// ---------------------------------------------------------------------------

// CRC32 lookup table (standard PNG CRC polynomial)
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function u32be(n) {
  return Buffer.from([(n >>> 24) & 0xFF, (n >>> 16) & 0xFF, (n >>> 8) & 0xFF, n & 0xFF]);
}

function pngChunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii');
  const body      = Buffer.concat([typeBytes, data]);
  return Buffer.concat([u32be(data.length), body, u32be(crc32(body))]);
}

/**
 * Encode an RGB pixel buffer (Uint8Array, width×height×3, top-to-bottom) as a
 * valid PNG Buffer.
 */
function encodePng(rgb, width, height) {
  // IHDR: width, height, bit-depth=8, colour-type=2 (RGB), compression=0, filter=0, interlace=0
  const ihdr = Buffer.concat([u32be(width), u32be(height), Buffer.from([8, 2, 0, 0, 0])]);

  // Build filtered rows: filter byte 0 (None) + RGB pixels
  const rowBytes = 1 + width * 3;
  const raw      = Buffer.alloc(height * rowBytes);
  for (let y = 0; y < height; y++) {
    raw[y * rowBytes] = 0;             // filter: None
    for (let x = 0; x < width; x++) {
      const src = (y * width + x) * 3;
      const dst = y * rowBytes + 1 + x * 3;
      raw[dst]     = rgb[src];
      raw[dst + 1] = rgb[src + 1];
      raw[dst + 2] = rgb[src + 2];
    }
  }

  const idat = zlib.deflateSync(raw, { level: 6 });

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),   // PNG signature
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// SVG polygon parser + software rasterizer
// ---------------------------------------------------------------------------

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function rasterizePolygon(pixels, width, height, vertices, fill) {
  const [r, g, b] = fill;
  const n         = vertices.length;
  const minY      = Math.max(0,          Math.ceil(Math.min(...vertices.map(v => v[1]))));
  const maxY      = Math.min(height - 1, Math.floor(Math.max(...vertices.map(v => v[1]))));

  for (let y = minY; y <= maxY; y++) {
    const xs = [];
    for (let i = 0; i < n; i++) {
      const [x0, y0] = vertices[i];
      const [x1, y1] = vertices[(i + 1) % n];
      if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
        xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
      }
    }
    xs.sort((a, c) => a - c);
    for (let i = 0; i < xs.length - 1; i += 2) {
      const x0 = Math.max(0, Math.ceil(xs[i]));
      const x1 = Math.min(width - 1, Math.floor(xs[i + 1]));
      for (let x = x0; x <= x1; x++) {
        const idx    = (y * width + x) * 3;
        pixels[idx]     = r;
        pixels[idx + 1] = g;
        pixels[idx + 2] = b;
      }
    }
  }
}

const SVG_WIDTH  = 400;
const SVG_HEIGHT = 300;

/**
 * Parse a generate-thumbnails SVG string and rasterise it into a PNG Buffer.
 * Only handles `<rect>` (background) and `<polygon>` elements.
 */
function svgToPng(svgStr) {
  // Background colour from the first <rect fill="...">
  const bgMatch = svgStr.match(/<rect[^>]+fill="([^"]+)"/);
  const bg      = bgMatch ? hexToRgb(bgMatch[1]) : [10, 10, 24];

  const pixels = new Uint8Array(SVG_WIDTH * SVG_HEIGHT * 3);
  for (let i = 0; i < SVG_WIDTH * SVG_HEIGHT; i++) {
    pixels[i * 3]     = bg[0];
    pixels[i * 3 + 1] = bg[1];
    pixels[i * 3 + 2] = bg[2];
  }

  const re = /<polygon points="([^"]+)" fill="([^"]+)"/g;
  let m;
  while ((m = re.exec(svgStr)) !== null) {
    const pts      = m[1].trim().split(/[\s,]+/).map(Number);
    const fill     = hexToRgb(m[2]);
    const vertices = [];
    for (let i = 0; i < pts.length - 1; i += 2) vertices.push([pts[i], pts[i + 1]]);
    rasterizePolygon(pixels, SVG_WIDTH, SVG_HEIGHT, vertices, fill);
  }

  return encodePng(pixels, SVG_WIDTH, SVG_HEIGHT);
}

// ---------------------------------------------------------------------------
// xAI API call
// ---------------------------------------------------------------------------
async function callEdits(pngBase64, prompt) {
  const res = await fetch('https://api.x.ai/v1/images/edits', {
    method:  'POST',
    headers: {
      'Authorization': `Bearer ${XAI_API_KEY}`,
      'Content-Type':  'application/json',
    },
    body: JSON.stringify({
      model:           'grok-imagine-image',
      prompt:          prompt.slice(0, 490),
      image:           { url: `data:image/png;base64,${pngBase64}`, type: 'image_url' },
      response_format: 'b64_json',
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message ?? `HTTP ${res.status}`);

  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) throw new Error('xAI returned no image data');
  return b64;
}

// ---------------------------------------------------------------------------
// Main — concurrent generation with hash-based caching
// ---------------------------------------------------------------------------
async function main() {
  if (!XAI_API_KEY) {
    console.log('generate-grok-renders: XAI_API_KEY not set — skipped.');
    return;
  }

  fs.mkdirSync(RENDERS_DIR, { recursive: true });
  console.log('generate-grok-renders: generating photorealistic module renders (concurrent, hash-based cache)…');

  const CACHE_FILE = path.join(RENDERS_DIR, '.cache.json');
  const cacheIndex = loadCacheIndex(CACHE_FILE);

  // Build task list
  const tasks = [];
  const taskMap = {}; // map task index to module id

  for (const { id, prompt } of MANIFEST) {
    const outPath  = path.join(RENDERS_DIR, `${id}.jpg`);
    const svgPath  = path.join(THUMBS_DIR,  `${id}.svg`);
    const sourceHash = hashFile(svgPath);
    const promptHash = hashString(prompt);
    const cacheKey = `${id}:${promptHash}`;
    const cacheEntry = cacheIndex[cacheKey];

    // Skip if no SVG thumbnail
    if (!fs.existsSync(svgPath)) {
      console.log(`  ${id}: skipped (no SVG thumbnail)`);
      continue;
    }

    // Check if regeneration is needed
    if (!shouldRegenerate(sourceHash, outPath, cacheEntry)) {
      console.log(`  ${id}: skipped (cache hit)`);
      continue;
    }

    // Add task for concurrent execution
    const taskIndex = tasks.length;
    taskMap[taskIndex] = { id, outPath, svgPath, prompt, cacheKey, sourceHash, promptHash };
    tasks.push(async () => {
      const svgStr    = fs.readFileSync(svgPath, 'utf8');
      const pngBuf    = svgToPng(svgStr);
      const pngBase64 = pngBuf.toString('base64');
      const b64       = await callEdits(pngBase64, prompt);
      fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
      return { id, success: true };
    });
  }

  if (tasks.length === 0) {
    console.log('generate-grok-renders: all renders cached.');
    console.log('generate-grok-renders: done.');
    return;
  }

  // Run tasks concurrently with backoff
  console.log(`  generating ${tasks.length} renders with concurrency=5…`);
  const results = await runWithConcurrency(tasks, {
    concurrency: 5,
    maxRetries: 3,
    initialDelayMs: 100,
    backoffFactor: 2,
  });

  // Process results and update cache
  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    const meta = taskMap[i];
    if (!meta) continue;

    if (result && result.error) {
      console.log(`  ${meta.id}: ERROR — ${result.error.message}`);
    } else if (result && result.success) {
      console.log(`  ${meta.id}: ok`);
      // Update cache
      cacheIndex[meta.cacheKey] = {
        sourceHash: meta.sourceHash,
        promptHash: meta.promptHash,
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Save cache
  saveCacheIndex(CACHE_FILE, cacheIndex);

  const summary = summarizeResults(results);
  console.log(`generate-grok-renders: ${summary.summary}`);
  console.log('generate-grok-renders: done.');
}

main().catch(err => {
  // Never fail the build
  console.error('generate-grok-renders: unexpected error:', err);
  process.exit(0);
});
