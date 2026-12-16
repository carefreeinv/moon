import fs from 'fs';
import path from 'path';
import slides from '../slides';

const site = path.join(__dirname, '../../../..');

describe('home page slides', () => {
  it.each(slides.map((s) => [s.file, s]))('%s has a committed render and a docs page', (file, slide) => {
    expect(fs.existsSync(path.join(site, 'static/img/grok-renders', file))).toBe(true);
    expect(fs.existsSync(path.join(site, `${slide.to.slice(1)}.mdx`))).toBe(true);
  });
});
