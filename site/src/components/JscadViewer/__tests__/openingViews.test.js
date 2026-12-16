import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';

const require = createRequire(import.meta.url);
const { getViewsForMode } = require('../cameraViews');
const { readViewer } = require('../../../../scripts/lib/viewer-manifest');

const docs = path.join(__dirname, '../../../../docs/modules');
const opening = (slug, mode) => {
  const { modes } = readViewer(fs.readFileSync(path.join(docs, `${slug}.mdx`), 'utf8'));
  return getViewsForMode(modes.find((m) => m.params?.mode === mode))[0];
};
// The frame is one unit across its largest side, centred on the origin.
const outside = (view) => Math.hypot(...view.pos) > 1;

describe('opening camera', () => {
  it('starts the default interior presets outside the hull', () => {
    expect(outside(getViewsForMode({ params: { mode: 'interior' } })[0])).toBe(true);
  });

  it.each(['starbay', 'starmethane'])('%s opens facing a cutaway that keeps -Y', (slug) => {
    expect(opening(slug, 'interior').pos[2]).toBeLessThan(-0.5);
  });

  it.each(['stargarage', 'starox'])('%s opens facing a cutaway that keeps +Y', (slug) => {
    expect(opening(slug, 'interior').pos[2]).toBeGreaterThan(0.5);
  });

  it.each([
    ['startruck', 'operating'],
    ['startube', 'standard'],
    ['startube', 'docking'],
    ['stardig', 'operating'],
    ['startrack', 'transit'],
    ['startrack', 'deployed'],
  ])('%s %s opens from above its ground plate', (slug, mode) => {
    expect(opening(slug, mode).pos[1]).toBeGreaterThan(0.3);
  });
});
