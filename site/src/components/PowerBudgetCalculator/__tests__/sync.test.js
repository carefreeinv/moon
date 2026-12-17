import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import manifest from '@site/data/modules';
import { MODULES, EXCLUDED, GROUPS } from '../modules';
import { parsePowerRow } from '../powerRow';

const site = path.join(__dirname, '../../../..');

function pageOf(entry) {
  const base = entry.docId ?? `modules/${entry.id}`;
  for (const ext of ['.mdx', '.md']) {
    const file = path.join(site, 'docs', base + ext);
    if (fs.existsSync(file)) return file;
  }
  throw new Error(`No page found for module ${entry.id} (looked for docs/${base}.mdx)`);
}

/** The figures a data entry claims, in the shape the parser returns. */
function claimed(m) {
  return m.tiers
    ? { kind: 'tiers', tiers: m.tiers, dedicated: Boolean(m.dedicated) }
    : { kind: 'figure', peak: m.peakKw, standby: m.standbyKw, dedicated: Boolean(m.dedicated) };
}

/**
 * What is wrong between one page and the data file, as readable lines naming
 * the page. A power row the parser cannot read is a problem, never skipped.
 */
export function problems(slug, markdown) {
  const { label, ...parsed } = parsePowerRow(markdown);
  const where = `docs/modules/${slug}`;
  const data = MODULES.find((m) => m.slug === slug);
  if (data) {
    if (parsed.kind === 'unreadable') return [`${where}: the "${label}" row cannot be read by powerRow.js; add a parsing rule or reword the row`];
    if (parsed.kind === 'absent' || parsed.kind === 'none') return [`${where}: listed in modules.js but the page has no readable power figure`];
    const { kind, ...rest } = parsed;
    const want = claimed(data);
    return JSON.stringify({ kind, ...rest }) === JSON.stringify(want)
      ? []
      : [`${where}: page says ${JSON.stringify(rest)} but modules.js has ${JSON.stringify(want)}`];
  }
  if (parsed.kind === 'figure' || parsed.kind === 'tiers') {
    return [`${where}: the page now gives a power figure; move it from EXCLUDED to MODULES`];
  }
  return [];
}

describe('module data against the pages', () => {
  const known = new Set(manifest.modules.map((m) => m.id));

  it('lists every module exactly once, as included or excluded', () => {
    const seen = [...MODULES.map((m) => m.slug), ...EXCLUDED.map((m) => m.slug)];
    expect(seen.filter((s, i) => seen.indexOf(s) !== i), 'listed twice').toEqual([]);
    expect(seen.filter((s) => !known.has(s)), 'not in the module manifest').toEqual([]);
    expect([...known].filter((s) => !seen.includes(s)), 'in the manifest but in neither list').toEqual([]);
  });

  it('names and groups every included module as the catalogue does', () => {
    for (const m of MODULES) {
      expect(m.name, m.slug).toBe(manifest.modules.find((x) => x.id === m.slug).title);
      expect(GROUPS, m.slug).toContain(m.group);
    }
  });

  it('matches the power row on every page', () => {
    const found = manifest.modules.flatMap((entry) => {
      const markdown = fs.readFileSync(pageOf(entry), 'utf8');
      return problems(entry.id, markdown);
    });
    expect(found).toEqual([]);
  });

  it('fails with the page name when a row cannot be read', () => {
    const page = '| Power requirement | Base grid connection via collar |\n';
    expect(problems('starspin', page)[0]).toMatch(/docs\/modules\/starspin: the "Power requirement" row cannot be read/);
  });

  it('fails when a figure differs from the page', () => {
    const page = '| Power requirement | ~9 kWe |\n';
    expect(problems('starspin', page)[0]).toMatch(/docs\/modules\/starspin: page says/);
  });

  it('fails when an excluded module gains a figure', () => {
    expect(problems('starhome', '| Power requirement | ~9 kWe |\n')[0]).toMatch(/starhome: the page now gives/);
  });
});
