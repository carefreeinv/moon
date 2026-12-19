import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { loadViewerManifest, readViewer, buildPrompt, PROMPT_LIMIT } = require('../lib/viewer-manifest');
const { snapshot, WIDTH, HEIGHT } = require('../lib/model-snapshot');

describe('viewer manifest', () => {
  const entries = loadViewerManifest();

  it('lists every viewer mode with a unique file name', () => {
    expect(new Set(entries.map((e) => e.page)).size).toBe(58);
    expect(entries).toHaveLength(151);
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

  it('asks for no added people, and says in space for views set in orbit', () => {
    const prompt = (id) => entries.find((e) => e.id === id).prompt;
    for (const e of entries) expect(e.prompt, e.id).toContain('Add no people absent from the reference.');
    for (const id of ['starboost', 'starboost--hex7', 'starhome--station', 'starexo', 'starexo--ring']) {
      expect(prompt(id), id).toContain('reference image in space.');
    }
    expect(prompt('starhome')).toContain('reference image on the Moon.');
    expect(prompt('starnose--surface')).not.toMatch(/astronaut/i);
  });

  it('shows the rim pictures: modules on the outer rim of a large ring, in space, no engines or people', () => {
    for (const id of ['pinwheel--rim', 'starschool', 'starmom--orbital', 'starhome--station']) {
      const e = entries.find((x) => x.id === id);
      expect(e.prompt.length, id).toBeLessThanOrEqual(PROMPT_LIMIT);
      expect(e.prompt, id).toContain('reference image in space.');
      expect(e.prompt, id).toMatch(/rim/);
      expect(e.prompt, id).toMatch(/no engines, no people/);
      expect(e.prompt, id).not.toMatch(/astronaut|crew|person|woman|man\b/i);
    }
  });

  it('draws a reference PNG of a model', () => {
    const png = snapshot(entries.find((e) => e.id === 'starbay--interior'));
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([WIDTH, HEIGHT]);
  });
});
