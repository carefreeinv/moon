// Each committed render must be one the viewer can request, and a page that
// has a render for a later mode must have one for its first mode too (the
// picture a reader sees when the page opens).
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { loadViewerManifest, readViewer } from '../lib/viewer-manifest';
import { openingModeIndex, renderId } from '../../src/components/JscadViewer/openingMode';
import renderIds from '../../src/components/JscadViewer/renderIds.json';
import { renderPath } from '../../src/components/JscadViewer/RenderOverlay';

const RENDERS = path.resolve(__dirname, '../../static/img/grok-renders');
const DOCS = path.resolve(__dirname, '../../docs');
const pageDoc = (page) => (fs.existsSync(path.join(DOCS, 'modules', `${page}.mdx`)) ? ['modules', `${page}.mdx`] : [`${page}.mdx`]);
const manifest = loadViewerManifest();
const committed = new Set(fs.readdirSync(RENDERS).filter((f) => f.endsWith('.jpg')).map((f) => f.replace(/\.jpg$/, '')));

describe('viewer render coverage', () => {
  it('the overlay asks for exactly the file each manifest entry is rendered to', () => {
    const firstOfPage = new Map();
    for (const e of manifest) {
      const index = firstOfPage.has(e.page) ? 1 : 0;
      firstOfPage.set(e.page, true);
      const sourceUrl = `/models/${e.page}.jscad.js`;
      expect(renderPath(sourceUrl, { params: e.params, imaginePrompt: 'p' }, index), e.id).toBe(`/img/grok-renders/${e.id}.jpg`);
    }
  });

  it('every committed render belongs to a viewer mode', () => {
    const ids = new Set(manifest.map((e) => e.id));
    expect([...committed].filter((id) => !ids.has(id))).toEqual([]);
  });

  it('a page with a render for a later mode also has one for its first mode', () => {
    const missing = [...new Set(manifest.filter((e) => committed.has(e.id)).map((e) => e.page))]
      .filter((page) => !committed.has(page));
    expect(missing).toEqual([]);
  });

  it("lists exactly the committed renders for the viewer's opening-mode rule", () => {
    expect([...renderIds].sort()).toEqual([...committed].sort());
  });

  it('every viewer opens on a mode that has a render, except the named pages', () => {
    const NO_RENDER = ['starspin']; // its render was dropped on purpose
    const opens = [];
    for (const page of new Set(manifest.map((e) => e.page))) {
      const viewer = readViewer(fs.readFileSync(path.join(DOCS, ...pageDoc(page)), 'utf8'));
      const sourceUrl = `/models/${page}.jscad.js`;
      const i = openingModeIndex(viewer.modes, sourceUrl, renderIds);
      const id = renderId(sourceUrl, viewer.modes[i], i);
      if (!committed.has(id)) opens.push(page);
    }
    expect(opens).toEqual(NO_RENDER);
  });
});
