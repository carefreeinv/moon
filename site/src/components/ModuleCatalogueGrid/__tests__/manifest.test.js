import { describe, it, expect } from 'vitest';
import { readdirSync, existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import manifest from '../../../../data/modules';

const site = resolve(__dirname, '../../../..');
const docPath = (m) => m.docId ?? `modules/${m.id}`;
const docFile = (id) =>
  ['.md', '.mdx'].map((ext) => resolve(site, 'docs', `${id}${ext}`)).find((p) => existsSync(p));
const docExists = (id) => docFile(id) !== undefined;
const frontMatterTags = (text) =>
  (text.match(/^tags:\s*\[([^\]]*)\]/m)?.[1] ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
const classLine = (text) => text.match(/^\*\*Class:\s*([^·*]+?)\s*(?:·|\*\*)/m)?.[1];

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

  it('every tag is a declared category', () => {
    const declared = new Set(manifest.categories.map((c) => c.id));
    const undeclared = modules.flatMap((m) =>
      m.tags.filter((t) => !declared.has(t)).map((t) => `${m.id}:${t}`)
    );
    expect(undeclared).toEqual([]);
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

  it("each page's front-matter tags match the manifest", () => {
    const drift = modules
      .map((m) => ({ id: m.id, doc: frontMatterTags(readFileSync(docFile(docPath(m)), 'utf8')), manifest: m.tags }))
      .filter((d) => [...d.doc].sort().join() !== [...d.manifest].sort().join());
    expect(drift).toEqual([]);
  });

  it("each module page's Class line matches the manifest class", () => {
    const drift = modules
      .filter((m) => docPath(m).startsWith('modules/'))
      .map((m) => ({ id: m.id, doc: classLine(readFileSync(docFile(docPath(m)), 'utf8')), manifest: m.class }))
      .filter((d) => d.doc !== d.manifest);
    expect(drift).toEqual([]);
  });
});
