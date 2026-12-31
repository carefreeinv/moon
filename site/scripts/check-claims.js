#!/usr/bin/env node
// Checks the claims on audited docs pages against their ledgers and sources.
//
//   node scripts/check-claims.js                  check every page that has a ledger
//   node scripts/check-claims.js --report <page>  list numeric statements no ledger covers
//   node scripts/check-claims.js --links          also request every source URL (needs network)
//
// The rules and file formats are described in docs/contributing.mdx.
'use strict';

const fs = require('fs');
const path = require('path');

const SITE = path.resolve(__dirname, '..');

const CLASSES = ['sourced', 'derived', 'assumption', 'speculative'];
const VERDICTS = ['holds', 'corrected', 'removed', 'open', 'unverified'];
const KINDS = ['peer-reviewed', 'agency report', 'standard', 'patent', 'vendor', 'news'];
const SOURCE_FIELDS = ['id', 'authors', 'title', 'venue', 'year', 'url', 'kind', 'accessed', 'location'];

// Footnotes that explain a claim instead of citing a source, by id prefix.
const NOTE_PREFIX = { assumption: ['design', 'assumed'], speculative: ['speculative'] };
const OPEN_PREFIX = ['open'];
const ALL_NOTES = [...Object.values(NOTE_PREFIX).flat(), ...OPEN_PREFIX];

const NUMBER = String.raw`\d+(?:[,\u202f\u00a0 ]\d{3})*(?:\.\d+)?`;
// Longest first, so "kWh" is not read as "kW".
const UNITS = [
  'kWh', 'MWh', 'GWh', 'kWe', 'MWe', 'GWe', 'kWt', 'MWt', 'kW', 'MW', 'GW', 'Wh', 'W',
  'MeV', 'keV', 'MJ', 'kJ', 'GJ', 'J', 'MN', 'kN', 'N', 'MPa', 'kPa', 'GPa', 'Pa', 'bar', 'psi',
  'km/h', 'km/s', 'm/s²', 'm/s', 'mm/s', 'm³', 'm²', 'km²', 'cm²', 'mm²',
  'km', 'cm', 'mm', 'µm', 'nm', 'm', 'kg', 'mg', 'µg', 'g', 'G', 'tonnes?', 't',
  'mSv', 'µSv', 'Sv', 'mGy', 'Gy', 'ppm', 'ppb', 'RPM', 'rpm', 'dB', 'GHz', 'MHz', 'kHz', 'Hz', 'lux',
  'kV', 'V', 'A', 'T', 'K', '°C', '°F', '°[NSEW]?', '%', '×', 'AU', 'PB', 'TB', 'GB', 'MB', 'Gbps', 'Mbps',
  'litres?', 'liters?', 'L', 'mL', 'seconds?', 'sec', 's', 'minutes?', 'min', 'hours?', 'hrs?', 'h',
  'days?', 'weeks?', 'months?', 'years?', 'yr', 'people', 'persons?', 'crew', 'residents', 'berths?',
  'units?', 'flights?', 'million', 'billion', 'percent', 'degrees?',
].join('|');
// "20 kW", "~30-50 bar", "30-day", "2 x 10 m", "8:1".
const QUANTITY = new RegExp(
  `(?<![\\w.^])[~≈<>≥≤±−-]?\\s?${NUMBER}(?:\\s*(?:[–−-]|to|×|x)\\s*${NUMBER})*(?:[\\s\\u00a0-]?(?:${UNITS})(?![A-Za-z])|:\\d+(?!\\d))`,
  'g',
);

/* ---------- arithmetic: numbers, + - * / ** and parentheses only ---------- */

/** Evaluates an arithmetic expression without `eval`. Throws on anything else. */
function evaluate(expression) {
  const tokens = [];
  const lexer = /\s*(?:(\d+(?:\.\d+)?(?:e[+-]?\d+)?)|(\*\*|[-+*/()]))/iy;
  const source = String(expression).trimEnd();
  while (lexer.lastIndex < source.length) {
    const at = lexer.lastIndex;
    const m = lexer.exec(source);
    if (!m) throw new Error(`unexpected character at "${source.slice(at, at + 12)}"`);
    tokens.push(m[1] === undefined ? m[2] : Number(m[1]));
  }
  let i = 0;
  const take = (...ops) => (ops.includes(tokens[i]) ? tokens[i++] : null);
  const primary = () => {
    if (typeof tokens[i] === 'number') return tokens[i++];
    if (!take('(')) throw new Error('expected a number or "("');
    const value = sum();
    if (!take(')')) throw new Error('missing ")"');
    return value;
  };
  const power = () => {
    const base = primary();
    return take('**') ? base ** unary() : base;
  };
  function unary() {
    if (take('-')) return -unary();
    return take('+') ? unary() : power();
  }
  const product = () => {
    let value = unary();
    for (let op = take('*', '/'); op; op = take('*', '/')) value = op === '*' ? value * unary() : value / unary();
    return value;
  };
  function sum() {
    let value = product();
    for (let op = take('+', '-'); op; op = take('+', '-')) value = op === '+' ? value + product() : value - product();
    return value;
  }
  const result = sum();
  if (i !== tokens.length) throw new Error(`unexpected "${tokens[i]}"`);
  if (!Number.isFinite(result)) throw new Error('the result is not a finite number');
  return result;
}

/* ---------- reading a page ---------- */

const blank = (s) => s.replace(/[^\n]/g, ' ');

/**
 * The page text a reader sees, same length and line numbers as the file:
 * everything else is replaced by spaces. Alt text, captions and Mermaid labels
 * stay, because they state figures too. Footnote definitions are read apart.
 */
function readable(markdown) {
  return markdown
    .replace(/^---\n[\s\S]*?\n---(?=\n|$)/, blank)
    .replace(/^(?:import|export)\s.*$/gm, blank)
    .replace(/\{\/\*[\s\S]*?\*\/\}|<!--[\s\S]*?-->/g, blank)
    .replace(/<JscadViewer\b[\s\S]*?\/>/g, blank)
    .replace(/^\[\^[^\]\s]+\]:.*(?:\n[ \t]+\S.*)*/gm, blank)
    .replace(/<[A-Za-z][^>]*>/g, (tag) => {
      const keep = tag.match(/\b(?:alt|caption|title|line)="[^"]*"/g) || [];
      let out = blank(tag);
      for (const k of keep) {
        const at = tag.indexOf(k);
        out = out.slice(0, at) + k + out.slice(at + k.length);
      }
      return out;
    })
    .replace(/\]\([^)\s]*\)/g, (link) => `]${' '.repeat(link.length - 1)}`);
}

/** Footnote definitions as { id: text }. */
function footnotes(markdown) {
  const defs = {};
  for (const m of markdown.matchAll(/^\[\^([^\]\s]+)\]:(.*(?:\n[ \t]+\S.*)*)/gm)) defs[m[1]] = m[2].trim();
  return defs;
}

const refsIn = (text) => [...text.matchAll(/\[\^([^\]\s]+)\](?!:)/g)].map((m) => m[1]);
const lineAt = (text, index) => text.slice(0, index).split('\n').length;

/** The full line (paragraph, list item or table row) around a position. */
function lineAround(text, index) {
  const end = text.indexOf('\n', index);
  return text.slice(text.lastIndexOf('\n', index - 1) + 1, end === -1 ? undefined : end);
}

/** Every numeric statement in readable text: { text, index, line }. */
function quantities(text) {
  // Footnote markers are not statements; keep the length.
  const bare = text.replace(/\[\^[^\]\s]+\]/g, blank);
  return [...bare.matchAll(QUANTITY)].map((m) => {
    const lead = m[0].length - m[0].trimStart().length;
    return { text: m[0].trim(), index: m.index + lead, line: lineAt(bare, m.index + lead) };
  });
}

const quotesOf = (claim) => [claim.quote].flat().filter((q) => typeof q === 'string' && q.trim());

/** Start positions of every copy of a quote. */
function occurrences(text, quote) {
  const found = [];
  for (let at = text.indexOf(quote); at !== -1; at = text.indexOf(quote, at + 1)) found.push(at);
  return found;
}

/** Numeric statements that no quote covers. */
function uncovered(text, claims = []) {
  const spans = claims
    .filter((c) => c.verdict !== 'removed')
    .flatMap(quotesOf)
    .flatMap((q) => occurrences(text, q).map((at) => [at, at + q.length]));
  return quantities(text).filter(
    (n) => !spans.some(([from, to]) => from <= n.index && n.index + n.text.length <= to),
  );
}

/** The numbers written in a string. */
const numbersIn = (text) =>
  [...text.replace(/\[\^[^\]\s]+\]/g, '').matchAll(new RegExp(NUMBER, 'g'))].map((m) =>
    Number(m[0].replace(/[,\u202f\u00a0 ]/g, '')),
  );

/* ---------- the rules ---------- */

function sourceProblems(files) {
  const problems = [];
  const sources = new Map();
  for (const { file, entries } of files) {
    if (!Array.isArray(entries)) {
      problems.push(`${file}: must be a list of sources`);
      continue;
    }
    for (const s of entries) {
      const where = `${file}: source "${s.id}"`;
      for (const field of SOURCE_FIELDS) if (!s[field]) problems.push(`${where} has no ${field}`);
      if (s.kind && !KINDS.includes(s.kind)) problems.push(`${where} has unknown kind "${s.kind}"`);
      if (s.url && !/^https:\/\/\S+$/.test(s.url)) problems.push(`${where} needs an https URL (a DOI as https://doi.org/...)`);
      if (s.accessed && !/^\d{4}-\d{2}-\d{2}$/.test(s.accessed)) problems.push(`${where} needs an accessed date as YYYY-MM-DD`);
      if (ALL_NOTES.some((p) => String(s.id).startsWith(p))) problems.push(`${where} starts with a prefix kept for notes`);
      if (sources.has(s.id)) problems.push(`${where} is already defined in ${sources.get(s.id).file}`);
      else sources.set(s.id, { ...s, file });
    }
  }
  return { problems, sources };
}

function calculationProblems(claim, quoted) {
  const problems = [];
  for (const c of [claim.calculation].flat().filter(Boolean)) {
    if (typeof c.expected !== 'number' || typeof c.tolerance !== 'number') {
      problems.push('calculation needs a numeric expected value and tolerance');
      continue;
    }
    try {
      const value = evaluate(c.expression);
      if (Math.abs(value - c.expected) > c.tolerance) {
        problems.push(`calculation gives ${Number(value.toPrecision(6))}, not ${c.expected} ± ${c.tolerance}`);
      }
    } catch (e) {
      problems.push(`calculation cannot be read: ${e.message}`);
    }
    if (claim.verdict !== 'removed' && !quoted.includes(c.expected)) {
      problems.push(`calculation expects ${c.expected}, which the quote does not state`);
    }
  }
  return problems;
}

function claimProblems(claim, text, defs, sources) {
  const problems = [];
  const quotes = quotesOf(claim);
  if (!quotes.length) return ['has no quote'];
  if (!CLASSES.includes(claim.class)) problems.push(`has unknown class "${claim.class}"`);
  if (!VERDICTS.includes(claim.verdict)) problems.push(`has unknown verdict "${claim.verdict}"`);

  if (claim.verdict === 'removed') {
    for (const q of quotes) if (text.includes(q)) problems.push(`is marked removed but the page still says "${q}"`);
    return [...problems, ...calculationProblems(claim, [])];
  }

  for (const q of quotes) if (!text.includes(q)) problems.push(`quotes text that is not on the page: "${q}"`);
  if (['corrected', 'open', 'unverified'].includes(claim.verdict) && !claim.note) {
    problems.push(`is ${claim.verdict} but has no note saying why`);
  }

  const quoted = quotes.flatMap(numbersIn);
  problems.push(...calculationProblems(claim, quoted));

  // A quote in alt text or a diagram cannot carry a footnote, so one marked copy is enough.
  const refs = new Set(quotes.flatMap((q) => occurrences(text, q).flatMap((at) => refsIn(lineAround(text, at)))));
  const hasNote = (prefixes) => [...refs].some((r) => prefixes.some((p) => r.startsWith(p)));

  if (claim.class === 'sourced' && claim.verdict !== 'unverified' && !claim.sources?.length) {
    problems.push('is sourced but names no source');
  }
  for (const id of claim.sources || []) {
    if (!sources.has(id)) problems.push(`names source "${id}", which is not in data/sources`);
    else if (!refs.has(id)) problems.push(`has no [^${id}] footnote on its line`);
  }
  if (claim.class === 'derived' && !claim.calculation) problems.push('is derived but has no calculation');
  const notes = NOTE_PREFIX[claim.class];
  const unsettled = ['open', 'unverified'].includes(claim.verdict);
  if (notes && !unsettled && !hasNote(notes)) problems.push(`is ${claim.class} but its line has no [^${notes.join('…] or [^')}…] note`);
  if (unsettled && !hasNote(OPEN_PREFIX)) {
    problems.push(`is ${claim.verdict} but its line has no [^open…] note`);
  }

  const q = claim.quantity;
  if (q) {
    if (!q.key || typeof q.value !== 'number' || !q.unit) problems.push('quantity needs a key, a numeric value and a unit');
    else if (!quoted.includes(q.value)) problems.push(`quantity ${q.key} is ${q.value}, which the quote does not state`);
  }
  return problems;
}

function pageProblems(page, markdown, ledger, sources) {
  const text = readable(markdown);
  const defs = footnotes(markdown);
  const claims = Array.isArray(ledger.claims) ? ledger.claims : [];
  const problems = [];
  if (!claims.length) problems.push(`${page}: the ledger has no claims`);

  const seen = new Set();
  for (const c of claims) {
    if (!c.id || seen.has(c.id)) problems.push(`${page}: claim id "${c.id}" is missing or repeated`);
    seen.add(c.id);
    problems.push(...claimProblems(c, text, defs, sources).map((p) => `${page}: claim "${c.id}" ${p}`));
  }

  const refs = new Set(refsIn(text));
  for (const id of refs) if (!(id in defs)) problems.push(`${page}: footnote [^${id}] has no text`);
  for (const [id, body] of Object.entries(defs)) {
    if (!refs.has(id)) problems.push(`${page}: footnote [^${id}] is never used`);
    if (ALL_NOTES.some((p) => id.startsWith(p))) continue;
    const s = sources.get(id);
    if (!s) problems.push(`${page}: footnote [^${id}] is neither a source in data/sources nor a labelled note`);
    else if (!body.includes(s.url)) problems.push(`${page}: footnote [^${id}] does not give the source's URL ${s.url}`);
  }

  for (const n of uncovered(text, claims)) problems.push(`${page}:${n.line}: "${n.text}" is in no ledger quote`);
  return problems;
}

/** A shared quantity must have one value and unit wherever it is claimed. */
function sharedProblems(ledgers) {
  const first = new Map();
  const problems = [];
  for (const { page, claims } of ledgers) {
    for (const c of claims || []) {
      const q = c.quantity;
      if (!q?.key || c.verdict === 'removed') continue;
      const known = first.get(q.key);
      if (!known) first.set(q.key, { ...q, page });
      else if (known.value !== q.value || known.unit !== q.unit) {
        problems.push(`${page}: ${q.key} is ${q.value} ${q.unit}, but ${known.page} says ${known.value} ${known.unit}`);
      }
    }
  }
  return problems;
}

/** Every problem in a set of pages, ledgers and sources held in memory. */
function check({ pages, ledgers, sourceFiles }) {
  const { problems, sources } = sourceProblems(sourceFiles);
  const audited = new Set();
  for (const ledger of ledgers) {
    if (audited.has(ledger.page)) problems.push(`${ledger.page}: has more than one ledger`);
    audited.add(ledger.page);
    const markdown = pages[ledger.page];
    if (markdown === undefined) problems.push(`${ledger.page}: the ledger's page does not exist`);
    else problems.push(...pageProblems(ledger.page, markdown, ledger, sources));
  }
  return [...problems, ...sharedProblems(ledgers)];
}

/* ---------- files and command line ---------- */

function jsonFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ file: f, data: JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }));
}

/** Ledgers, sources and audited pages of a site folder, ready for `check`. */
function load(site = SITE) {
  const ledgers = jsonFiles(path.join(site, 'data/claims')).map((f) => f.data);
  const sourceFiles = jsonFiles(path.join(site, 'data/sources')).map((f) => ({ file: f.file, entries: f.data }));
  const pages = {};
  for (const { page } of ledgers) {
    const file = path.join(site, 'docs', String(page));
    if (fs.existsSync(file)) pages[page] = fs.readFileSync(file, 'utf8');
  }
  return { pages, ledgers, sourceFiles };
}

function report(page, site = SITE) {
  const name = path.relative(path.join(site, 'docs'), path.resolve(page));
  const file = path.join(site, 'docs', name);
  const ledger = load(site).ledgers.find((l) => l.page === name);
  const text = readable(fs.readFileSync(file, 'utf8'));
  const lines = text.split('\n');
  const byLine = new Map();
  for (const n of uncovered(text, ledger?.claims)) byLine.set(n.line, [...(byLine.get(n.line) || []), n.text]);
  return [...byLine].map(([line, found]) => ({ line, found, text: lines[line - 1].replace(/\s+/g, ' ').trim() }));
}

async function deadLinks(sourceFiles) {
  const urls = [...new Set(sourceFiles.flatMap((f) => f.entries.map((s) => s.url)))];
  const results = await Promise.all(
    urls.map(async (url) => {
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0' } });
        await res.body?.cancel();
        return res.ok ? null : `${url} answered ${res.status}`;
      } catch (e) {
        return `${url} failed: ${e.message}`;
      }
    }),
  );
  return results.filter(Boolean);
}

async function main(argv) {
  const at = argv.indexOf('--report');
  if (at !== -1) {
    if (!argv[at + 1]) throw new Error('--report needs a page, for example docs/modules/starox.mdx');
    const rows = report(argv[at + 1]);
    for (const r of rows) console.log(`${r.line}: ${r.found.join(' | ')}\n    ${r.text.slice(0, 200)}`);
    console.log(`\n${rows.length} line(s) with numeric statements that no ledger covers.`);
    console.log('Claims in words or without units are not listed: read the page too.');
    return 0;
  }
  const loaded = load();
  const problems = check(loaded);
  if (argv.includes('--links')) problems.push(...(await deadLinks(loaded.sourceFiles)));
  for (const p of problems) console.error(p);
  const claims = loaded.ledgers.reduce((n, l) => n + (l.claims?.length || 0), 0);
  console.log(`${loaded.ledgers.length} audited page(s), ${claims} claim(s), ${problems.length} problem(s).`);
  return problems.length ? 1 : 0;
}

if (require.main === module) {
  main(process.argv.slice(2)).then(
    (code) => {
      process.exitCode = code;
    },
    (e) => {
      console.error(e.message);
      process.exitCode = 2;
    },
  );
}

module.exports = { evaluate, readable, quantities, uncovered, check, load, report };
