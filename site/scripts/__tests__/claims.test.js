import { describe, expect, it } from 'vitest';
import path from 'path';
import { evaluate, quantities, readable, uncovered, check, load, report } from '../check-claims';

const SITE = path.resolve(__dirname, '../..');
const URL = 'https://doi.org/10.1000/example';

const source = (over = {}) => ({
  id: 'example', authors: 'A. Author', title: 'T', venue: 'V', year: 2020, url: URL,
  kind: 'peer-reviewed', accessed: '2026-01-31', location: 'Table 1', ...over,
});

const PAGE = `---
description: Uses 999 kW in front matter
---

The stack needs 55 kWh per kg.[^example]
At 2 kg a day that is 110 kWh.
The tank holds 30 days.[^design]

[^example]: A. Author, T. ${URL} (Table 1)
[^design]: Chosen by this project.
`;

const CLAIMS = [
  { id: 'energy', quote: 'needs 55 kWh per kg', class: 'sourced', verdict: 'holds', sources: ['example'] },
  {
    id: 'daily', quote: 'At 2 kg a day that is 110 kWh', class: 'derived', verdict: 'holds',
    calculation: { expression: '2 * 55', expected: 110, tolerance: 0.5 },
  },
  { id: 'tank', quote: 'holds 30 days', class: 'assumption', verdict: 'holds' },
];

/** Problems of the passing page after changing one claim, the page or the sources. */
function problems({ id, change = {}, page = PAGE, claims = CLAIMS, sources = [source()], more = [] } = {}) {
  const edited = claims.map((c) => (c && c.id === id ? { ...c, ...change } : c));
  return check({
    pages: { 'a.mdx': page, 'b.mdx': PAGE },
    ledgers: [{ page: 'a.mdx', claims: edited }, ...more],
    sourceFiles: [{ file: 'one.json', entries: sources }],
  });
}

describe('evaluate', () => {
  it('follows the usual order of operations', () => {
    expect(evaluate('2 + 3 * 4')).toBe(14);
    expect(evaluate('(2 + 3) * -4')).toBe(-20);
    expect(evaluate('10 - 4 - 3')).toBe(3);
    expect(evaluate('2 ** 3 ** 2')).toBe(512);
    expect(evaluate('-2 ** 2')).toBe(-4);
    expect(evaluate('(3 ** 2 + 4 ** 2) ** 0.5')).toBe(5);
    expect(evaluate('1.5e3 / 3')).toBe(500);
  });

  it('refuses anything that is not arithmetic', () => {
    for (const bad of ['process.exit()', 'a + 1', '1 +', '(1', '1 2', '', '2; 3', '1 / 0']) {
      expect(() => evaluate(bad), bad).toThrow();
    }
  });
});

describe('finding figures', () => {
  const found = (s) => quantities(readable(s)).map((q) => q.text);

  it('finds numbers with units, ranges and ratios', () => {
    expect(found('~150 kWe, 30–50 bar, a 30-day supply, 80°C, 10%, 1,750 m/s and 8:1')).toEqual([
      '~150 kWe', '30–50 bar', '30-day', '80°C', '10%', '1,750 m/s', '8:1',
    ]);
  });

  it('ignores bare numbers, formulas, links, footnote ids and viewer settings', () => {
    expect(found('Flight 12, H2O, [see](./page-20-km), text[^std-10-m] <JscadViewer height={500} label="5 m" />')).toEqual([]);
  });

  it('reads alt text and Mermaid labels, and keeps line numbers', () => {
    const page = 'one\n<Figure name="x" alt="A 9 m hull" />\n```mermaid\nA["10 bar"]\n```\n';
    expect(quantities(readable(page)).map((q) => [q.text, q.line])).toEqual([['9 m', 2], ['10 bar', 4]]);
  });

  it('finds spelled-out units, money, powers of ten and marked-up numbers', () => {
    const text = '47 metres, $2,000, €3 million, 0.02 mJ, 5 tons, 6 feet, 3 mbar, 2 kilograms, **20** kg, 20&nbsp;kg, 10⁸ K, -40 °C';
    expect(found(text)).toEqual([
      '47 metres', '$2,000', '€3 million', '0.02 mJ', '5 tons', '6 feet', '3 mbar', '2 kilograms', '20** kg', '20&nbsp;kg', '10⁸ K', '-40 °C',
    ]);
  });

  it('reads the notes that explain a claim, but not the ones that cite a source', () => {
    expect(found('x\n\n[^design]: Sized for 6 hours.\n[^std]: Page 9, 5 kg.\n')).toEqual(['6 hours']);
  });

  it('counts every copy of a quote as covered', () => {
    expect(uncovered('5 kg here and 5 kg there', [{ quote: '5 kg', verdict: 'holds' }])).toEqual([]);
  });
});

describe('the rules', () => {
  it('passes a page that follows them all', () => {
    expect(problems()).toEqual([]);
  });

  const cases = [
    ['a figure in no quote', { page: PAGE.replace('The tank', 'It weighs 7 t. The tank') }, /a\.mdx:7: "7 t" is in no ledger quote/],
    ['a quote that left the page', { id: 'tank', change: { quote: 'holds 31 days' } }, /not on the page: "holds 31 days"/],
    ['a wrong calculation', { id: 'daily', change: { calculation: { expression: '2 * 50', expected: 110, tolerance: 0.5 } } }, /gives 100, not 110/],
    ['a calculation the page does not state', { id: 'daily', change: { calculation: { expression: '2 * 60', expected: 120, tolerance: 0 } } }, /expects 120, which the quote does not state/],
    ['code in a calculation', { id: 'daily', change: { calculation: { expression: 'process.exit()', expected: 110, tolerance: 0 } } }, /cannot be read/],
    ['a derived claim without a calculation', { id: 'daily', change: { calculation: undefined } }, /derived but has no calculation/],
    ['a sourced claim without a source', { id: 'energy', change: { sources: [] } }, /names no source/],
    ['an unknown source', { id: 'energy', change: { sources: ['nope'] } }, /"nope", which is not in data\/sources/],
    ['a source cited on another line', { id: 'tank', change: { sources: ['example'] } }, /has no \[\^example\] footnote on its line/],
    ['a footnote without the source URL', { page: PAGE.replace(`T. ${URL}`, 'T.') }, /does not give the source's URL/],
    ['a footnote that is no source or note', { page: PAGE.replaceAll('[^design]', '[^misc]') }, /\[\^misc\] is neither/],
    ['a footnote with no text', { page: PAGE.replace(/\n\[\^design\]:.*/, '') }, /\[\^design\] has no text/],
    ['a footnote nobody uses', { page: PAGE.replace('30 days.[^design]', '30 days.') }, /\[\^design\] is never used/],
    ['an unlabelled assumption', { page: PAGE.replace('30 days.[^design]', '30 days.') }, /"tank" is assumption but its line has no/],
    ['an unlabelled speculation', { id: 'tank', change: { class: 'speculative' } }, /has no \[\^speculative…\] note/],
    ['an open claim the page hides', { id: 'tank', change: { verdict: 'open', note: 'x' } }, /has no \[\^open…\] note/],
    ['a correction without a note', { id: 'tank', change: { verdict: 'corrected' } }, /has no note saying why/],
    ['a removed claim still on the page', { id: 'tank', change: { verdict: 'removed' } }, /still says "holds 30 days"/],
    ['an unknown class', { id: 'tank', change: { class: 'guess' } }, /unknown class/],
    ['an unknown verdict', { id: 'tank', change: { verdict: 'fine' } }, /unknown verdict/],
    ['a repeated claim id', { id: 'tank', change: { id: 'daily' } }, /"daily" is missing or repeated/],
    ['a claim without a quote', { id: 'tank', change: { quote: ' ' } }, /has no quote/],
    ['a ledger without claims', { claims: [] }, /ledger has no claims/],
    ['a source with a missing field', { sources: [source({ location: '' })] }, /has no location/],
    ['a source of unknown kind', { sources: [source({ kind: 'blog' })] }, /unknown kind/],
    ['a source without an https link', { sources: [source({ url: '10.1000/example' })] }, /needs an https URL/],
    ['a repeated source id', { sources: [source(), source()] }, /already defined/],
    ['a second ledger for a page', { more: [{ page: 'a.mdx', claims: CLAIMS }] }, /more than one ledger/],
    ['a ledger for a missing page', { more: [{ page: 'gone.mdx', claims: CLAIMS }] }, /page does not exist/],
    ['a quote that is on the page twice', { page: PAGE.replace('The tank', 'It holds 30 days. The tank') }, /on the page 2 times/],
    ['a figure in a note', { page: PAGE.replace('by this project', 'for 9 hours') }, /"9 hours" is in no ledger quote/],
    ['a longer link that starts with the source URL', { page: PAGE.replace(`${URL} (`, `${URL}-other (`) }, /does not give the source's URL/],
    ['a footnote that does not say where', { page: PAGE.replace(' (Table 1)', '') }, /does not say where in the source: "Table 1"/],
    ['an empty calculation', { id: 'daily', change: { calculation: [] } }, /derived but has no calculation/],
    ['a tolerance that accepts anything', { id: 'daily', change: { calculation: { expression: '900', expected: 110, tolerance: 1000 } } }, /has tolerance 1000/],
    ['a quantity in another unit', { id: 'tank', change: { quantity: { key: 'k', value: 30, unit: 'hours' } } }, /is in hours, but the quote says 30 day/],
    ['a claim that is no object', { claims: [...CLAIMS, null] }, /every claim must be an object/],
    ['a source that is no object', { sources: [source(), null] }, /every source must be an object/],
    ['a ledger that is no object', { more: [null] }, /must hold one object/],
    ['a quantity the quote does not state', { id: 'tank', change: { quantity: { key: 'k', value: 31, unit: 'd' } } }, /k is 31, which the quote does not state/],
  ];
  it.each(cases)('fails on %s', (_name, input, message) => {
    expect(problems(input).join('\n')).toMatch(message);
  });

  it('accepts a negative quantity', () => {
    const page = PAGE.replace('holds 30 days', 'holds gas at -40 °C');
    const change = { quote: 'gas at -40 °C', quantity: { key: 'k', value: -40, unit: '°C' } };
    expect(problems({ id: 'tank', change, page })).toEqual([]);
  });

  it('fails when two pages give a shared quantity different values', () => {
    const quantity = { key: 'tank.days', value: 30, unit: 'days' };
    const other = (value) => {
      const claims = CLAIMS.map((c) =>
        c.id === 'tank' ? { ...c, quote: `holds ${value} days`, quantity: { ...quantity, value } } : c,
      );
      return check({
        pages: { 'a.mdx': PAGE, 'b.mdx': PAGE.replace('30 days', `${value} days`) },
        ledgers: [
          { page: 'a.mdx', claims: CLAIMS.map((c) => (c.id === 'tank' ? { ...c, quantity } : c)) },
          { page: 'b.mdx', claims },
        ],
        sourceFiles: [{ file: 'one.json', entries: [source()] }],
      });
    };
    expect(other(30)).toEqual([]);
    expect(other(20)).toEqual(['b.mdx: tank.days is 20 days, but a.mdx says 30 days']);
  });
});

describe('the site', () => {
  it('has no problem on any audited page', () => {
    expect(check(load(SITE))).toEqual([]);
  });

  it('lists the uncovered figures of a page without a ledger', () => {
    // game.md has figures and is not audited yet; pick another page when it is.
    const rows = report(path.join(SITE, 'docs/game.md'), SITE);
    expect(rows.flatMap((r) => r.found)).toContain('>50 %');
  });
});
