/**
 * Reads the power figure from a module page. The pages word it in several ways,
 * so the rules are few and explicit; anything outside them is "unreadable" and
 * the sync test fails with the page name rather than skipping it.
 *
 * Rules, applied to the text of the row's value cell:
 *  1. Markdown links keep their text, bold markers and "~" are dropped, and
 *     anything in parentheses is ignored (it only explains the load).
 *  2. "None" means the module draws no power: { kind: 'none' }.
 *  3. "T1: 3 kWe · T2: 8 kWe ..." is a list of tiers: { kind: 'tiers' }.
 *  4. Otherwise the text is split at ";". The first clause that is not a
 *     "startup" clause gives the peak, as "N kW" or "A-B kW" (kW or kWe, or MW).
 *     A clause containing "standby" gives the standby figure; without one,
 *     standby equals peak.
 *  5. "dedicated" in the first clause marks a load on its own supply; a later
 *     "supplied by dedicated ..." clause does not (Starforge).
 */

/** Row labels that hold a module's power figure, in the order they are tried. */
export const POWER_LABELS = [
  'Power requirement',
  'Power draw',
  'Total power draw',
  'Primary power',
  'Power source',
  'Power supply',
  'Solar input',
];

const FIGURE = /(\d+(?:\.\d+)?)(?:\s*[–-]\s*(\d+(?:\.\d+)?))?\s*(kWe|kW|MWe|MW)\b/;
const TIER = /^(\w+):\s*(\d+(?:\.\d+)?)\s*kWe?$/;

function clean(cell) {
  return cell
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/~/g, '')
    .trim();
}

/** "5-10 kW" gives [5, 10]; "8 kWe" gives 8; no figure gives null. */
function figure(clause) {
  const m = FIGURE.exec(clause);
  if (!m) return null;
  const scale = m[3].startsWith('MW') ? 1000 : 1;
  const low = Number(m[1]) * scale;
  return m[2] === undefined ? low : [low, Number(m[2]) * scale];
}

/** Parses one value cell. See the rules above. */
export function parsePowerCell(cell) {
  const text = clean(cell);
  if (/^none\b/i.test(text)) return { kind: 'none' };
  const dedicated = /dedicated/i.test(text.split(';')[0]);

  if (/^\w+:\s*\d/.test(text)) {
    const tiers = text.split('·').map((part) => TIER.exec(part.trim()));
    if (tiers.some((t) => t === null)) return { kind: 'unreadable' };
    return { kind: 'tiers', tiers: tiers.map((t) => ({ label: t[1], kw: Number(t[2]) })), dedicated };
  }

  const clauses = text.split(';').map((c) => c.trim());
  const first = clauses.find((c) => !/^startup/i.test(c));
  const peak = first === undefined ? null : figure(first);
  if (peak === null) return { kind: 'unreadable' };
  const standbyClause = clauses.find((c) => /standby/i.test(c));
  const standby = standbyClause === undefined ? peak : figure(standbyClause);
  if (standby === null) return { kind: 'unreadable' };
  return { kind: 'figure', peak, standby, dedicated };
}

/**
 * Finds the power row in a page's markdown tables and parses it. Returns
 * { kind: 'absent' } when the page has no row with a known power label.
 */
export function parsePowerRow(markdown) {
  const rows = markdown
    .split('\n')
    .filter((line) => line.trimStart().startsWith('|'))
    .map((line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
  for (const row of rows) {
    const label = row[0].replace(/\*\*/g, '');
    if (POWER_LABELS.some((l) => l.toLowerCase() === label.toLowerCase()) && row.length > 1) {
      return { label, ...parsePowerCell(row.slice(1).join('|')) };
    }
  }
  return { kind: 'absent' };
}
