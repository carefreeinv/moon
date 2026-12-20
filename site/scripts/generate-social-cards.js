#!/usr/bin/env node
/**
 * generate-social-cards.js
 *
 * Makes the 1200x630 cards that social platforms, chat apps and search results
 * show when a link to the site is shared (og:image / twitter:image). Each card
 * shows a whole committed process infographic under a strip with the site title and
 * tagline; the strip never covers the scene, so its captions stay readable. The
 * default card (static/img/social/default.jpg) uses the Starforge scene.
 *
 * Local only: it reads the committed infographics, makes no network or paid
 * call, and is never run by prebuild, build or CI. The output is committed.
 * Title text is drawn through librsvg, so the font depends on the machine that
 * runs this; that is why the JPEGs are committed rather than made at build time.
 *
 * Usage: npm --prefix site run social-cards [-- --id=a,b] [--dry-run] [--help]
 */

'use strict';

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { writeFileAtomic } = require('./lib/asset-manager');
const { DIAGRAMS } = require('./generate-infographics');

const SITE_DIR = path.join(__dirname, '..');
const SOURCE_DIR = path.join(SITE_DIR, 'static/img/infographics');
const OUT_DIR = path.join(SITE_DIR, 'static/img/social');

const CARD = { width: 1200, height: 630 };
const MAX_BYTES = 300 * 1024;
/** The infographic the default card is made from. */
const DEFAULT_DIAGRAM = 'starforge-process';
const BAND_HEIGHT = 118;
const FONT = 'DejaVu Sans, Lato, Helvetica, Arial, sans-serif';

function escapeXml(text) {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
}

/**
 * The title strip as an SVG the size of the card: a solid dark strip across the
 * top with two lines of text. The scene is placed below it, so the strip never
 * covers a caption.
 */
function bandSvg({ title, tagline }) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD.width}" height="${CARD.height}">` +
      `<rect width="${CARD.width}" height="${BAND_HEIGHT}" fill="#05070b"/>` +
      `<text x="48" y="64" font-family="${FONT}" font-size="54" font-weight="700" fill="#fff">${escapeXml(title)}</text>` +
      `<text x="50" y="97" font-family="${FONT}" font-size="22" fill="#e4e8ee">${escapeXml(tagline)}</text>` +
      '</svg>'
  );
}

/**
 * The card for one source image, as JPEG bytes under MAX_BYTES. The whole scene is
 * scaled to fit below the title strip (nothing is cropped, so none of its captions
 * is lost or covered); a dark blurred copy of the scene fills the sides.
 */
async function makeCard(sourceFile, text) {
  const sceneBox = { width: CARD.width, height: CARD.height - BAND_HEIGHT };
  const backdrop = await sharp(sourceFile)
    .resize(CARD.width, CARD.height, { fit: 'cover' })
    .blur(28)
    .modulate({ brightness: 0.45 })
    .toBuffer();
  const scene = await sharp(sourceFile).resize(sceneBox.width, sceneBox.height, { fit: 'inside' }).toBuffer();
  const { width } = await sharp(scene).metadata();
  const base = await sharp(backdrop)
    .composite([
      { input: scene, left: Math.round((CARD.width - width) / 2), top: BAND_HEIGHT },
      { input: bandSvg(text) },
    ])
    .toBuffer();
  for (const quality of [86, 80, 74, 68, 60]) {
    const jpeg = await sharp(base).jpeg({ quality, mozjpeg: true }).toBuffer();
    if (jpeg.length <= MAX_BYTES) return jpeg;
  }
  throw new Error(`card from ${path.basename(sourceFile)} stays over ${MAX_BYTES} bytes`);
}

/**
 * Output names (without .jpg) and the diagram each is made from: the default, then
 * one card per page, made from the first infographic listed for that page.
 */
function plannedCards(diagrams = DIAGRAMS) {
  const firstOnPage = diagrams.filter((d, i) => diagrams.findIndex((e) => e.page === d.page) === i);
  return [{ name: 'default', diagramId: DEFAULT_DIAGRAM }, ...firstOnPage.map((d) => ({ name: d.id, diagramId: d.id }))];
}

function siteText() {
  const { title, tagline } = require('../docusaurus.config.js');
  return { title, tagline };
}

async function main({ ids, dryRun = false, outDir = OUT_DIR, sourceDir = SOURCE_DIR, log = console.log } = {}) {
  const planned = plannedCards().filter((c) => !ids || ids.includes(c.name));
  if (ids) {
    const unknown = ids.filter((id) => !planned.some((c) => c.name === id));
    if (unknown.length) throw new Error(`unknown card: ${unknown.join(', ')}`);
  }
  if (!dryRun) fs.mkdirSync(outDir, { recursive: true });
  const text = siteText();
  for (const { name, diagramId } of planned) {
    const source = path.join(sourceDir, `${diagramId}--landscape.jpg`);
    const out = path.join(outDir, `${name}.jpg`);
    if (dryRun) {
      log(`would make ${path.relative(SITE_DIR, out)} from ${path.relative(SITE_DIR, source)}`);
      continue;
    }
    const jpeg = await makeCard(source, text);
    writeFileAtomic(out, jpeg);
    log(`made ${path.relative(SITE_DIR, out)} (${Math.round(jpeg.length / 1024)} KB)`);
  }
  return 0;
}

function parseArgs(argv) {
  const options = {};
  for (const arg of argv) {
    const [flag, ...rest] = arg.split('=');
    const value = rest.join('=');
    if (flag === '--id' && value) options.ids = value.split(',').map((s) => s.trim());
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else throw new Error(`unknown option: ${arg}`);
  }
  return options;
}

const HELP = `generate-social-cards — 1200x630 share cards from the committed infographics (local; no network)

  (no options)   make every card: default (${DEFAULT_DIAGRAM}) and one per infographic
  --id=a,b       only those cards ('default' or an infographic id)
  --dry-run      list what would be made

Output: static/img/social/<name>.jpg, committed. Needs sharp.
`;

module.exports = { main, parseArgs, plannedCards, makeCard, CARD, MAX_BYTES, DEFAULT_DIAGRAM, OUT_DIR };

if (require.main === module) {
  (async () => {
    const { help, ...options } = parseArgs(process.argv.slice(2));
    if (help) {
      process.stdout.write(HELP);
      return 0;
    }
    return main(options);
  })().then(
    (code) => process.exit(code),
    (err) => {
      console.error('generate-social-cards:', err.message);
      process.exit(1);
    }
  );
}
