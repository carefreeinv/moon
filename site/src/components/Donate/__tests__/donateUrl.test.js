import fs from 'fs';
import path from 'path';
import { DONATE_URL } from '@site/src/donate';

const site = path.join(__dirname, '../../../..');
const SKIP = new Set(['node_modules', 'build', '.docusaurus', 'static', '__tests__']);
const TEXT = /\.(js|jsx|mjs|md|mdx|css|json)$/;

function sources(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (SKIP.has(entry.name)) return [];
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sources(full);
    return TEXT.test(entry.name) && entry.name !== 'package-lock.json' ? [full] : [];
  });
}

describe('donation link', () => {
  it('is written in one file only, which every other place imports', () => {
    const holders = sources(site)
      .filter((file) => fs.readFileSync(file, 'utf8').includes(DONATE_URL))
      .map((file) => path.relative(site, file));
    expect(holders).toEqual(['src/donate.js']);
  });
});
