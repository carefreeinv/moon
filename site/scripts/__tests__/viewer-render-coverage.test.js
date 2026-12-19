// Each committed render must be one the viewer can request, and a page that
// has a render for a later mode must have one for its first mode too (the
// picture a reader sees when the page opens).
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { loadViewerManifest } from '../lib/viewer-manifest';
import { renderPath } from '../../src/components/JscadViewer/RenderOverlay';

const RENDERS = path.resolve(__dirname, '../../static/img/grok-renders');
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
});
