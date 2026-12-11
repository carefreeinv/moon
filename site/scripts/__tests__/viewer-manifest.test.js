import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { loadViewerManifest, readViewer, buildPrompt, PROMPT_LIMIT } = require('../lib/viewer-manifest');
const { snapshot, WIDTH, HEIGHT } = require('../lib/model-snapshot');

describe('viewer manifest', () => {
  const entries = loadViewerManifest();

  it('lists every viewer mode with a unique file name', () => {
    expect(new Set(entries.map((e) => e.page)).size).toBe(57);
    expect(entries).toHaveLength(145);
    expect(new Set(entries.map((e) => e.id)).size).toBe(entries.length);
  });

  it("matches the model name, which the viewer uses to find a page's render", () => {
    for (const e of entries) expect(e.modelFile.endsWith(`/${e.page}.jscad.js`), e.id).toBe(true);
  });

  it('parses the modes literal without evaluating the page', () => {
    const page = '<JscadViewer sourceUrl="/models/a.jscad.js" modes={[{ params: { mode: "x", n: -1 } }]}/>';
    expect(readViewer(page).modes).toEqual([{ params: { mode: 'x', n: -1 } }]);
    expect(() => readViewer(page.replace('"x"', 'process.exit()'))).toThrow(/unsupported/);
  });

  it('refuses a prompt that would be cut off', () => {
    expect(() => buildPrompt('x'.repeat(PROMPT_LIMIT), 'a')).toThrow(/shorten imaginePrompt/);
  });

  it('puts a scale figure on surface views only', () => {
    const figure = (id) => entries.find((e) => e.id === id).figure;
    expect(figure('starbay')).toEqual({ groundZ: null });
    expect(figure('starpiles--anchored')).toEqual({ groundZ: 0 });
    for (const id of ['starbay--interior', 'starbay--descent', 'starboost', 'pinwheel', 'starvault']) {
      expect(figure(id), id).toBeNull();
    }
    const entry = entries.find((e) => e.id === 'starbay');
    expect(snapshot(entry).equals(snapshot({ ...entry, figure: null }))).toBe(false);
  });

  it('draws a reference PNG of a model', () => {
    const png = snapshot(entries.find((e) => e.id === 'starbay--interior'));
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([WIDTH, HEIGHT]);
  });
});
