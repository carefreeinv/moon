import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import {
  COPY, REPO_URL, BRANCH, editUrl, pick, placementIndex, variantIndex,
} from '@site/src/contribute';

const docs = path.join(__dirname, '../../docs');

function pages(dir = docs, prefix = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? pages(path.join(dir, e.name), `${prefix}${e.name}/`)
      : /\.mdx?$/.test(e.name) ? [`${prefix}${e.name}`] : []);
}

const sectionCount = (rel) => {
  const text = fs.readFileSync(path.join(docs, rel), 'utf8').replace(/```[\s\S]*?```/g, '');
  return (text.match(/^## /gm) || []).length;
};

describe('editUrl', () => {
  it('opens the source on main in the GitHub editor, keeping the extension', () => {
    expect(editUrl('modules/starox.mdx')).toBe(`${REPO_URL}/edit/${BRANCH}/site/docs/modules/starox.mdx`);
    expect(editUrl('transit.md')).toMatch(/\/site\/docs\/transit\.md$/);
    expect(BRANCH).toBe('main');
  });
  it('uses forward slashes for a Windows-style path', () => {
    expect(editUrl('modules\\starox.mdx')).toBe(editUrl('modules/starox.mdx'));
  });
  it('points at a file that exists for every real page', () => {
    const all = pages();
    expect(all.length).toBeGreaterThan(50);
    for (const rel of all) {
      const onDisk = editUrl(rel).slice(`${REPO_URL}/edit/${BRANCH}/`.length);
      expect(fs.existsSync(path.join(__dirname, '../../..', onDisk)), onDisk).toBe(true);
    }
  });
});

describe('seeded choice', () => {
  it('is stable across calls', () => {
    expect(pick('a/b.mdx', 7)).toBe(pick('a/b.mdx', 7));
    expect(placementIndex('a/b.mdx', 8)).toBe(placementIndex('a/b.mdx', 8));
    expect(variantIndex('a/b.mdx')).toBe(variantIndex('a/b.mdx'));
  });
  it('gives no placement for fewer than three sections', () => {
    expect(placementIndex('x.mdx', 0)).toBe(-1);
    expect(placementIndex('x.mdx', 2)).toBe(-1);
    expect(placementIndex('x.mdx', 3)).toBeGreaterThan(0);
  });
  it('never places before the first section, and always before the last or an earlier one', () => {
    for (const rel of pages()) {
      const n = sectionCount(rel);
      if (n < 3) continue;
      const i = placementIndex(rel, n);
      expect(i).toBeGreaterThanOrEqual(1);
      expect(i).toBeLessThanOrEqual(n - 1);
    }
  });
  it('spreads positions and wording over the real pages', () => {
    const eligible = pages().filter((rel) => sectionCount(rel) >= 3);
    expect(eligible.length).toBeGreaterThan(20);
    expect(new Set(eligible.map((r) => placementIndex(r, sectionCount(r)))).size).toBeGreaterThan(3);
    expect(new Set(eligible.map(variantIndex)).size).toBe(COPY.length);
  });
  it('starts with the requested wording', () => {
    expect(COPY[0].slice(0, 2).join('')).toBe('Have an idea? Spot an issue? Contribute!');
  });
});
