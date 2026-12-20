// Share cards: every infographic has a 1200x630 card under the size cap, the default
// exists and is what themeConfig.image names, and each page that owns an infographic
// points its front matter at its card.
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { DIAGRAMS } from '../generate-infographics';
import { CARD, MAX_BYTES, DEFAULT_DIAGRAM, plannedCards } from '../generate-social-cards';

const SITE = path.resolve(__dirname, '../..');
const SOCIAL = path.join(SITE, 'static/img/social');
const config = require('../../docusaurus.config.js');

describe('social cards', () => {
  it('makes a default card from an infographic that exists', () => {
    expect(DIAGRAMS.map((d) => d.id)).toContain(DEFAULT_DIAGRAM);
    expect(plannedCards().map((c) => c.name)).toContain('default');
  });

  it.each(plannedCards())('$name: 1200x630 JPEG under the size cap', async ({ name }) => {
    const file = path.join(SOCIAL, `${name}.jpg`);
    expect(fs.existsSync(file), `${name}.jpg missing: run npm --prefix site run social-cards`).toBe(true);
    expect(fs.statSync(file).size).toBeLessThanOrEqual(MAX_BYTES);
    const meta = await sharp(file).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(['jpeg', CARD.width, CARD.height]);
  });

  it('themeConfig.image names the default card', () => {
    expect(config.themeConfig.image).toBe('img/social/default.jpg');
    expect(fs.existsSync(path.join(SITE, 'static', config.themeConfig.image))).toBe(true);
  });

  it('sets the twitter and og image metadata', () => {
    const meta = config.themeConfig.metadata;
    const value = (key) => meta.find((m) => m.name === key || m.property === key)?.content;
    expect(value('twitter:card')).toBe('summary_large_image');
    expect(value('og:image:width')).toBe(String(CARD.width));
    expect(value('og:image:height')).toBe(String(CARD.height));
    expect(value('og:image:alt')).toBeTruthy();
  });

  it('makes one card per page, from the first infographic listed for it', () => {
    const pages = [...new Set(DIAGRAMS.map((d) => d.page))];
    const cards = plannedCards().filter((c) => c.name !== 'default');
    expect(cards).toHaveLength(pages.length);
    for (const page of pages) {
      expect(cards.map((c) => c.name)).toContain(DIAGRAMS.find((d) => d.page === page).id);
    }
  });

  it.each(plannedCards().filter((c) => c.name !== 'default').map((c) => ({ id: c.name, page: DIAGRAMS.find((d) => d.id === c.name).page })))('$id: its page sets image front matter to its card', ({ id, page }) => {
    const text = fs.readFileSync(path.join(SITE, page), 'utf8');
    const front = text.slice(4, text.indexOf('\n---\n', 4));
    expect(front).toContain(`image: /img/social/${id}.jpg`);
    expect(front.match(/^image:/gm)).toHaveLength(1);
  });
});
