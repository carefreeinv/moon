/** Power-budget maths: pure functions, no React. All power is in kW. */

/** How a range [low, high] is read: its low end, midpoint or high end. */
export const RANGE_MODES = ['low', 'mid', 'high'];

/** A figure as one number: a plain number as is, a range by `mode`. */
export function resolve(value, mode = 'mid') {
  if (!Array.isArray(value)) return value;
  const [low, high] = value;
  if (mode === 'low') return low;
  if (mode === 'high') return high;
  return (low + high) / 2;
}

/** The tier a selection names, or the middle one when it names none. */
function tierOf(module, tierLabel) {
  const found = module.tiers.find((t) => t.label === tierLabel);
  return found ?? module.tiers[Math.floor((module.tiers.length - 1) / 2)];
}

/** One module's { peakKw, standbyKw } as single numbers. */
export function moduleLoad(module, { mode = 'mid', tier } = {}) {
  if (module.tiers) {
    const { kw } = tierOf(module, tier);
    return { peakKw: kw, standbyKw: kw };
  }
  return { peakKw: resolve(module.peakKw, mode), standbyKw: resolve(module.standbyKw, mode) };
}

function sum(selection, modules, includeDedicated, mode) {
  const bySlug = new Map(modules.map((m) => [m.slug, m]));
  let peakKw = 0;
  let standbyKw = 0;
  let separateKw = 0;
  for (const { slug, count = 1, tier } of selection) {
    const module = bySlug.get(slug);
    if (!module) throw new Error(`Unknown module: ${slug}`);
    const load = moduleLoad(module, { mode, tier });
    if (module.dedicated && !includeDedicated) {
      separateKw += load.peakKw * count;
    } else {
      peakKw += load.peakKw * count;
      standbyKw += load.standbyKw * count;
    }
  }
  return { peakKw, standbyKw, separateKw };
}

/**
 * Totals for a selection of { slug, count?, tier? }. Loads the pages say have
 * their own array are left out of the totals (reported as `separateKw`) unless
 * `includeDedicated`. `peakRange` and `standbyRange` are [low, high] with every
 * range read at its low and high end.
 */
export function totals(selection, { includeDedicated = false, mode = 'mid', modules } = {}) {
  const now = sum(selection, modules, includeDedicated, mode);
  const low = sum(selection, modules, includeDedicated, 'low');
  const high = sum(selection, modules, includeDedicated, 'high');
  return {
    ...now,
    peakRange: [low.peakKw, high.peakKw],
    standbyRange: [low.standbyKw, high.standbyKw],
  };
}

/** Starpower units needed to carry `peakKw` plus the margin, each giving `unitKw`. */
export function unitsNeeded(peakKw, unitKw, marginPct) {
  const requiredKw = peakKw * (1 + marginPct / 100);
  return { requiredKw, units: Math.max(0, Math.ceil(requiredKw / unitKw - 1e-9)) };
}

/** Surplus (positive) or shortfall (negative) of `units` against the margined peak. */
export function balance(peakKw, units, unitKw, marginPct) {
  const { requiredKw } = unitsNeeded(peakKw, unitKw, marginPct);
  return { requiredKw, capacityKw: units * unitKw, surplusKw: units * unitKw - requiredKw };
}
