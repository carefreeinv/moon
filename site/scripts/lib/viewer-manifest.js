/**
 * One render per mode of every 3D viewer, read from the docs pages. The page's
 * `<JscadViewer modes={[…]}>` literal is the only place prompts are edited.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const { getViewsForMode } = require('../../src/components/JscadViewer/cameraViews');

const SITE_DIR = path.join(__dirname, '../..');

const PROMPT_LIMIT = 490;
// Views set away from the surface. Saying "on the Moon" for them lands them on it.
const IN_SPACE = new Set([
  'starboost', 'starboost--hex7', 'starhome--station', 'starmom--orbital',
  'starschool', 'starschool--transit', 'pinwheel', 'pinwheel--catch', 'pinwheel--rim',
  'starexo', 'starexo--pair', 'starexo--ring', 'startrack--expanding', 'startrack--transit',
]);

// The image model draws added people far too large, so it is asked for none.
const style = (id) =>
  `Photorealistic repaint of the reference image ${IN_SPACE.has(id) ? 'in space' : 'on the Moon'}. ` +
  'Keep its exact shape, camera angle and framing; add no new structure. ' +
  'Add no people absent from the reference. ';

/** Value of a literal expression node. Page source is parsed, never evaluated. */
function literal(node) {
  switch (node.type) {
    case 'Literal':
      return node.value;
    case 'ArrayExpression':
      return node.elements.map(literal);
    case 'ObjectExpression':
      return Object.fromEntries(node.properties.map((p) => [p.key.name ?? p.key.value, literal(p.value)]));
    case 'TemplateLiteral':
      if (node.expressions.length === 0) return node.quasis[0].value.cooked;
      break;
    case 'UnaryExpression':
      if (node.operator === '-') return -literal(node.argument);
      break;
    default:
  }
  throw new Error(`unsupported ${node.type} in a modes literal`);
}

/** The first viewer on a page: its model file and modes, or null. */
function readViewer(text) {
  const body = text.replace(/^```[\s\S]*?^```/gm, '');
  const start = body.indexOf('<JscadViewer');
  if (start < 0) return null;
  const model = body.slice(start).match(/sourceUrl=["']\/models\/([\w.-]+\.jscad\.js)["']/)?.[1];
  const modesAt = body.indexOf('modes={', start);
  if (!model || modesAt < 0) return null;
  const node = acorn.parseExpressionAt(body, modesAt + 'modes={'.length, { ecmaVersion: 'latest' });
  return { model, modes: literal(node) };
}

function docFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return docFiles(p);
    return /\.mdx?$/.test(e.name) ? [p] : [];
  });
}

function buildPrompt(subject, id) {
  const prompt = `${style(id)}Subject: ${subject}`;
  if (prompt.length > PROMPT_LIMIT) {
    throw new Error(`${id}: prompt is ${prompt.length} characters; shorten imaginePrompt by ${prompt.length - PROMPT_LIMIT}`);
  }
  return prompt;
}

/**
 * Entries for every page and mode. A page's first mode keeps `<page>.jpg`, which
 * the catalogue grid also shows; the others are `<page>--<mode>.jpg`.
 */
function loadViewerManifest(siteDir = SITE_DIR) {
  const modelsDir = path.join(siteDir, 'static/models');
  const entries = [];
  for (const file of docFiles(path.join(siteDir, 'docs')).sort()) {
    const viewer = readViewer(fs.readFileSync(file, 'utf8'));
    if (!viewer) continue;
    const page = path.basename(file).replace(/\.mdx?$/, '');
    const modelFile = path.join(modelsDir, viewer.model);
    const modelText = fs.readFileSync(modelFile, 'utf8');
    viewer.modes.forEach((mode, i) => {
      if (!mode.imaginePrompt) return;
      const id = i === 0 ? page : `${page}--${mode.params?.mode}`;
      const params = mode.params ?? {};
      // The viewer opens interiors close up against a wall, which tells Grok
      // nothing, so use the whole-model "Overview" camera when there is one.
      const views = getViewsForMode(mode);
      const view = views.find((v) => v.label === 'Overview') ?? views[0];
      entries.push({
        id,
        page,
        modelFile,
        params,
        view,
        prompt: buildPrompt(mode.imaginePrompt, id),
        // What the reference image depends on; a change re-renders.
        source: JSON.stringify([modelText, params, view]),
      });
    });
  }
  return entries;
}

module.exports = { loadViewerManifest, readViewer, buildPrompt, PROMPT_LIMIT };
