// Every process infographic has both images, a current cache entry, alt text and
// its Mermaid block under it (the record of what the picture shows).
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { DIAGRAMS, ORIENTATIONS, describe as describeImage, extractMermaid } from '../generate-infographics';

const SITE = path.resolve(__dirname, '../..');
const IMAGES = path.join(SITE, 'static/img/infographics');
let cache = {};
try {
  cache = JSON.parse(fs.readFileSync(path.join(IMAGES, '.cache.json'), 'utf8'));
} catch {
  // each image then fails below with the "run npm run infographics" message
}

describe('infographics', () => {
  it('lists each diagram once', () => {
    const ids = DIAGRAMS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(DIAGRAMS)('$id: has a scene and short captions', ({ scene, captions }) => {
    expect(scene.length).toBeGreaterThan(100);
    expect(captions.length).toBeGreaterThan(0);
    for (const c of captions) expect(c.length).toBeLessThanOrEqual(40);
  });

  describe.each(DIAGRAMS)('$id', (diagram) => {
    const page = fs.readFileSync(path.join(SITE, diagram.page), 'utf8');

    it.each(Object.keys(ORIENTATIONS))('%s image exists and its cache entry is current', (orientation) => {
      const { key, hash } = describeImage(diagram, orientation);
      expect(fs.existsSync(path.join(IMAGES, `${key}.jpg`))).toBe(true);
      expect(cache[key]?.hash, `${key}: run npm run infographics to remake it`).toBe(hash);
    });

    it('is embedded with alt text, and keeps its Mermaid block under it', () => {
      const alt = new RegExp(`<Infographic\\s+id="${diagram.id}"\\s+alt="([^"]+)"`).exec(page);
      expect(alt, 'no <Infographic> with alt text on the page').not.toBeNull();
      expect(alt[1].length).toBeGreaterThan(80);
      expect(extractMermaid(page, diagram.heading, diagram.block)).toMatch(/^flowchart/);
      const embedAt = page.indexOf(`id="${diagram.id}"`);
      const open = page.indexOf('<details>', embedAt);
      const fence = page.indexOf('```mermaid', open);
      expect(open).toBeGreaterThan(embedAt);
      expect(fence, 'the Mermaid block must sit inside <details>').toBeGreaterThan(open);
      expect(page.indexOf('</details>', fence)).toBeGreaterThan(fence);
      expect(page.slice(open, fence)).not.toContain('</details>');
    });
  });

  it('picks the nth Mermaid block under one heading', () => {
    const page = '## Heading\n\n```mermaid\nflowchart TD\n  A\n```\n\ntext\n\n```mermaid\nflowchart TB\n  B\n```\n';
    expect(extractMermaid(page, 'Heading')).toContain('A');
    expect(extractMermaid(page, 'Heading', 1)).toContain('B');
    expect(() => extractMermaid(page, 'Heading', 2)).toThrow(/no mermaid block 2/);
  });

  it('has no image without a diagram', () => {
    const files = fs.readdirSync(IMAGES).filter((f) => f.endsWith('.jpg')).sort();
    const expected = DIAGRAMS.flatMap((d) => Object.keys(ORIENTATIONS).map((o) => `${d.id}--${o}.jpg`)).sort();
    expect(files).toEqual(expected);
  });
});
