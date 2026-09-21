#!/usr/bin/env node
/**
 * generate-textures.js
 *
 * Generates per-module UV-wrap texture SVG files stored in
 * site/static/img/textures/.  Each SVG is a 2048×1024 painted livery
 * (2:1 aspect matching CylinderGeometry UV layout) that wraps around the
 * module hull in the 3D viewer.
 *
 * Design: solid category-colour hull, depth gradient, vertical panel seams,
 * and a centred module-type emblem — no text, no horizontal bands.
 *
 * Run standalone:  node scripts/generate-textures.js
 * Also hooked into site/package.json prebuild chain.
 *
 * Caching: existing files are skipped.  Delete a file to regenerate it.
 */

'use strict';

const fs   = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, '../static/img/textures');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Module palette — category colour per slug
// ---------------------------------------------------------------------------
const MODULES = {
  starhome:     '#b83010', // habitat      — terracotta
  starcafe:     '#1a7828', // food/dining  — forest green
  stargarden:   '#1a9025', // garden       — vivid green
  starbano:     '#1a8030', // sanitation   — warm green
  stargym:      '#0aacac', // fitness      — electric teal
  starcare:     '#0a45cc', // medical      — cobalt blue
  starhospital: '#0a45cc', // medical      — cobalt blue
  starlab:      '#6614cc', // science      — deep violet
  stardata:     '#0a5ee8', // data/compute — electric blue
  staroffice:   '#c07800', // operations   — amber
  starworkshop: '#cc6800', // workshop     — orange-amber
  startheater:  '#8800cc', // entertainment — vivid purple
  starstudio:   '#8800cc', // entertainment — vivid purple
  starlox:      '#3890c0', // cryo/ISRU    — icy blue
  starwash:     '#00a0a0', // hygiene      — fresh cyan
  starquiver:   '#cc9900', // logistics    — bright gold
  startower:    '#c07800', // tower        — amber
  startube:     '#cc9900', // tube         — gold
};

// ---------------------------------------------------------------------------
// Emblem generators — centred at (cx, cy), scale r ≈ 220 px
// Each returns an SVG fragment with white semi-transparent shapes.
// ---------------------------------------------------------------------------
const EMBLEMS = {

  // Three horizontal rectangles = porthole windows → habitat module
  habitat(cx, cy, r) {
    const w = r * 1.4, h = r * 0.20, gap = r * 0.28;
    return [
      `<rect x="${cx - w/2}" y="${cy - gap - h}" width="${w}" height="${h}" rx="${h * 0.35}" fill="white" opacity="0.55"/>`,
      `<rect x="${cx - w/2}" y="${cy - h / 2}"   width="${w}" height="${h}" rx="${h * 0.35}" fill="white" opacity="0.55"/>`,
      `<rect x="${cx - w/2}" y="${cy + gap}"      width="${w}" height="${h}" rx="${h * 0.35}" fill="white" opacity="0.55"/>`,
    ].join('\n    ');
  },

  // Circle with inner ring = plate/bowl → dining / café module
  food(cx, cy, r) {
    return `
    <circle cx="${cx}" cy="${cy}" r="${r * 0.46}" fill="none" stroke="white" stroke-width="${r * 0.10}" opacity="0.60"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.20}" fill="white" opacity="0.45"/>`;
  },

  // Leaf shape = organic growth → garden / sanitation module
  plant(cx, cy, r) {
    return `
    <path d="M ${cx} ${cy - r*0.46}
             Q ${cx + r*0.46} ${cy} ${cx} ${cy + r*0.26}
             Q ${cx - r*0.46} ${cy} ${cx} ${cy - r*0.46} Z"
          fill="white" opacity="0.55"/>
    <line x1="${cx}" y1="${cy + r*0.26}" x2="${cx}" y2="${cy + r*0.52}"
          stroke="white" stroke-width="${r * 0.08}" stroke-linecap="round" opacity="0.55"/>`;
  },

  // Bold cross = first aid / medical
  medical(cx, cy, r) {
    const arm = r * 0.20, len = r * 0.50;
    return `
    <rect x="${cx - arm}" y="${cy - len}" width="${arm*2}" height="${len*2}" rx="${arm * 0.4}" fill="white" opacity="0.65"/>
    <rect x="${cx - len}" y="${cy - arm}" width="${len*2}" height="${arm*2}" rx="${arm * 0.4}" fill="white" opacity="0.65"/>`;
  },

  // Double sine wave = water / hygiene
  wave(cx, cy, r) {
    return `
    <path d="M ${cx - r*0.50} ${cy - r*0.10}
             C ${cx - r*0.25} ${cy - r*0.38}, ${cx + r*0.25} ${cy + r*0.18}, ${cx + r*0.50} ${cy - r*0.10}"
          fill="none" stroke="white" stroke-width="${r * 0.11}" stroke-linecap="round" opacity="0.65"/>
    <path d="M ${cx - r*0.50} ${cy + r*0.18}
             C ${cx - r*0.25} ${cy - r*0.10}, ${cx + r*0.25} ${cy + r*0.46}, ${cx + r*0.50} ${cy + r*0.18}"
          fill="none" stroke="white" stroke-width="${r * 0.11}" stroke-linecap="round" opacity="0.65"/>`;
  },

  // Upward lightning bolt = energy / motion → fitness module
  fitness(cx, cy, r) {
    return `
    <path d="M ${cx - r*0.28} ${cy + r*0.48}
             L ${cx + r*0.10} ${cy + r*0.04}
             L ${cx - r*0.10} ${cy + r*0.04}
             L ${cx + r*0.28} ${cy - r*0.48}"
          fill="none" stroke="white" stroke-width="${r * 0.14}"
          stroke-linejoin="round" stroke-linecap="round" opacity="0.65"/>`;
  },

  // Hexagon outline + centre node = molecular / data
  science(cx, cy, r) {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = i * Math.PI / 3 - Math.PI / 6;
      return `${(cx + r * 0.46 * Math.cos(a)).toFixed(1)},${(cy + r * 0.46 * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
    return `
    <polygon points="${pts}" fill="none" stroke="white" stroke-width="${r * 0.09}" opacity="0.65"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.16}" fill="white" opacity="0.55"/>`;
  },

  // Document outline with ruled lines = office / workshop operations
  operations(cx, cy, r) {
    const w = r * 0.80, h = r * 0.64, x = cx - w / 2, y = cy - h / 2;
    return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r * 0.06}" fill="none" stroke="white" stroke-width="${r * 0.09}" opacity="0.65"/>
    <rect x="${x + w*0.14}" y="${y + h*0.30}" width="${w * 0.72}" height="${r * 0.09}" rx="${r * 0.03}" fill="white" opacity="0.42"/>
    <rect x="${x + w*0.14}" y="${y + h*0.52}" width="${w * 0.52}" height="${r * 0.09}" rx="${r * 0.03}" fill="white" opacity="0.42"/>`;
  },

  // Stage arch + spotlight beam = theater / studio
  media(cx, cy, r) {
    return `
    <path d="M ${cx - r*0.48} ${cy + r*0.22}
             A ${r * 0.50} ${r * 0.50} 0 0 1 ${cx + r*0.48} ${cy + r*0.22}"
          fill="none" stroke="white" stroke-width="${r * 0.10}" stroke-linecap="round" opacity="0.65"/>
    <circle cx="${cx}" cy="${cy + r*0.22}" r="${r * 0.13}" fill="white" opacity="0.60"/>
    <line x1="${cx}" y1="${cy + r*0.09}" x2="${cx}" y2="${cy - r*0.28}"
          stroke="white" stroke-width="${r * 0.08}" stroke-linecap="round" opacity="0.60"/>`;
  },

  // Diamond outline with inner fill = logistics / container storage
  logistics(cx, cy, r) {
    return `
    <polygon points="${cx},${cy - r*0.50} ${cx + r*0.40},${cy} ${cx},${cy + r*0.50} ${cx - r*0.40},${cy}"
             fill="none" stroke="white" stroke-width="${r * 0.09}" opacity="0.65"/>
    <polygon points="${cx},${cy - r*0.22} ${cx + r*0.18},${cy} ${cx},${cy + r*0.22} ${cx - r*0.18},${cy}"
             fill="white" opacity="0.45"/>`;
  },

  // Snowflake (6 spokes + end dots) = cryogenic / LOX
  cryo(cx, cy, r) {
    const spokes = Array.from({ length: 6 }, (_, i) => {
      const a = i * Math.PI / 3;
      const ex = (cx + r * 0.50 * Math.cos(a)).toFixed(1);
      const ey = (cy + r * 0.50 * Math.sin(a)).toFixed(1);
      return `<line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" stroke="white" stroke-width="${r * 0.08}" stroke-linecap="round" opacity="0.65"/>
    <circle cx="${ex}" cy="${ey}" r="${r * 0.07}" fill="white" opacity="0.60"/>`;
    }).join('\n    ');
    return `
    ${spokes}
    <circle cx="${cx}" cy="${cy}" r="${r * 0.10}" fill="white" opacity="0.65"/>`;
  },
};

// ---------------------------------------------------------------------------
// Module → emblem key
// ---------------------------------------------------------------------------
const MODULE_EMBLEM = {
  starhome:     'habitat',
  starcafe:     'food',
  stargarden:   'plant',
  starbano:     'plant',
  stargym:      'fitness',
  starcare:     'medical',
  starhospital: 'medical',
  starlab:      'science',
  stardata:     'science',
  staroffice:   'operations',
  starworkshop: 'operations',
  startheater:  'media',
  starstudio:   'media',
  starlox:      'cryo',
  starwash:     'wave',
  starquiver:   'logistics',
  startower:    'operations',
  startube:     'cryo',
};

// ---------------------------------------------------------------------------
// SVG generator
// ---------------------------------------------------------------------------
function generateSVG(slug, hex) {
  const CW = 2048, CH = 1024;
  const cx  = CW / 2, cy = CH / 2;
  const r   = 220; // emblem scale radius in px

  const emblemKey = MODULE_EMBLEM[slug] ?? 'operations';
  const emblemFn  = EMBLEMS[emblemKey];
  const emblemSVG = emblemFn ? emblemFn(cx, cy, r) : '';

  // Vertical panel seam lines — 4 seams divide the circumference into quadrants
  const seams = [512, 1024, 1536].map(x =>
    `<line x1="${x}" y1="0" x2="${x}" y2="${CH}" stroke="rgba(0,0,0,0.20)" stroke-width="4"/>`
  ).join('\n  ');

  // Slightly lighter version of the base colour for the "highlight" edge effect
  const highlight = hex + '80'; // 50% transparent base colour over white gradient

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
     width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}">
  <defs>
    <!-- Top-lit gradient: mimics ambient light on a painted curved hull -->
    <linearGradient id="vg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="white" stop-opacity="0.30"/>
      <stop offset="40%"  stop-color="white" stop-opacity="0.00"/>
      <stop offset="100%" stop-color="black" stop-opacity="0.25"/>
    </linearGradient>
    <!-- Horizontal edge vignette: slightly darker near the UV seam edges -->
    <linearGradient id="hg" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="black" stop-opacity="0.15"/>
      <stop offset="8%"   stop-color="black" stop-opacity="0.00"/>
      <stop offset="92%"  stop-color="black" stop-opacity="0.00"/>
      <stop offset="100%" stop-color="black" stop-opacity="0.15"/>
    </linearGradient>
  </defs>

  <!-- 1. Solid category-colour base — the whole hull is painted this colour -->
  <rect width="${CW}" height="${CH}" fill="${hex}"/>

  <!-- 2. Depth gradient overlay -->
  <rect width="${CW}" height="${CH}" fill="url(#vg)"/>

  <!-- 3. Edge vignette so the UV seam blends less harshly -->
  <rect width="${CW}" height="${CH}" fill="url(#hg)"/>

  <!-- 4. Vertical panel construction lines -->
  ${seams}

  <!-- 5. Module-type emblem — pure geometry, no text -->
  ${emblemSVG}
</svg>
`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
let generated = 0, skipped = 0;

for (const [slug, hex] of Object.entries(MODULES)) {
  const outPath = path.join(OUT_DIR, `${slug}.svg`);
  if (fs.existsSync(outPath)) {
    console.log(`  skip  ${slug}.svg`);
    skipped++;
    continue;
  }
  const svg = generateSVG(slug, hex);
  fs.writeFileSync(outPath, svg, 'utf8');
  console.log(`  write ${slug}.svg`);
  generated++;
}

console.log(`\nTextures: ${generated} generated, ${skipped} skipped.`);
