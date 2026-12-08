import { describe, it, expect } from 'vitest';
import { readdirSync, existsSync } from 'fs';
import { resolve } from 'path';
import manifest from '../../../../data/modules';

const site = resolve(__dirname, '../../../..');
const docPath = (m) => m.docId ?? `modules/${m.id}`;
const docExists = (id) =>
  ['.md', '.mdx'].some((ext) => existsSync(resolve(site, 'docs', `${id}${ext}`)));

describe('data/modules.js', () => {
  const { modules } = manifest;

  it('has no duplicate ids', () => {
    const ids = modules.map((m) => m.id);
    expect(ids.length).toBe(new Set(ids).size);
  });

  it('every module has a page', () => {
    const missing = modules.filter((m) => !docExists(docPath(m))).map((m) => m.id);
    expect(missing).toEqual([]);
  });

  it('every page under docs/modules has a module', () => {
    const ids = new Set(modules.map((m) => m.id));
    const pages = readdirSync(resolve(site, 'docs/modules'))
      .filter((f) => /\.mdx?$/.test(f) && !f.startsWith('index.'))
      .map((f) => f.replace(/\.mdx?$/, ''));
    expect(pages.filter((p) => !ids.has(p))).toEqual([]);
  });

  it('every module has the fields the tile and sidebar show', () => {
    for (const m of modules) {
      expect(m.title, m.id).toBeTruthy();
      expect(m.class, m.id).toBeTruthy();
      expect(m.purpose, m.id).toBeTruthy();
      expect(m.tags.length, m.id).toBeGreaterThan(0);
    }
  });

  it('the sidebar takes each module entry from the manifest', async () => {
    const { default: sidebars } = await import('../../../../sidebars.js');
    const entries = [];
    (function walk(x) {
      if (Array.isArray(x)) return x.forEach(walk);
      if (x && typeof x === 'object') {
        if (x.type === 'doc') entries.push(x);
        Object.values(x).forEach(walk);
      }
    })(sidebars);
    for (const m of modules) {
      const entry = entries.find((e) => e.id === docPath(m));
      expect(entry, m.id).toBeDefined();
      expect(entry.customProps.tags).toEqual(m.tags);
    }
  });
});
