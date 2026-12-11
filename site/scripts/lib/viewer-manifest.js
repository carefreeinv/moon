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
const STYLE =
  'Photorealistic repaint of the reference image on the Moon. Keep its exact shape, ' +
  'camera angle and framing; add no new structure. ';
// Naming a size where the reference shows nobody makes the image model add someone.
const WITH_FIGURE = 'Any person shown is 2 m tall, to scale. ';
const WITHOUT_FIGURE = 'Add no people absent from the reference. ';

// Modes shown standing on the Moon: their reference gets a suited figure for scale.
const SURFACE_MODES = new Set([
  'exterior', 'surface', 'standby', 'operating', 'anchored', 'deployed',
  'landed', 'campus', 'active', 'moon', 'standard', 'stowed',
]);
// Parts of these are dug in or buried, so the surface is at z = 0, not at their lowest point.
const DUG_IN = new Set(['stardig', 'starpiles', 'starscrew', 'starvault']);

// So wide or tall that a figure would be a few pixels: naming a person who can
// hardly be seen invites the image model to add a large one.
const TOO_LARGE = new Set([
  'starcarousel', 'starcarousel--landed', 'starspin', 'startent--deployed',
  'startower', 'startrack--deployed', 'starvault',
]);

/** Where the scale figure goes, or null for a view that gets none. */
function scaleFigure(id, page, params) {
  if (!SURFACE_MODES.has(params.mode) || id === 'starpower--stowed' || TOO_LARGE.has(id)) return null;
  return { groundZ: DUG_IN.has(page) ? 0 : null };
}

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

function buildPrompt(subject, id, figure) {
  const prompt = `${STYLE}${figure ? WITH_FIGURE : WITHOUT_FIGURE}Subject: ${subject}`;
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
      const figure = scaleFigure(id, page, params);
      entries.push({
        id,
        figure,
        page,
        modelFile,
        params,
        view,
        prompt: buildPrompt(mode.imaginePrompt, id, figure),
        // What the reference image depends on; a change re-renders.
        source: JSON.stringify(figure ? [modelText, params, view, figure] : [modelText, params, view]),
      });
    });
  }
  return entries;
}

module.exports = { loadViewerManifest, readViewer, buildPrompt, PROMPT_LIMIT };
