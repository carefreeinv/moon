/**
 * Find the upright cylindrical hull that a name label can be wrapped around.
 *
 * Works on JSCAD polygons (Z up) and looks for outward-facing vertical facets
 * centred on the model's Z axis. Facets at one distance from the axis form one
 * hull; the largest by surface area wins. Returns null when there is no such
 * hull (rovers, trusses, horizontal tubes, domes), so no label is drawn.
 *
 * Angles are radians in the JSCAD XY plane, anticlockwise from +X.
 */

const SECTORS = 72;
const SLICES = 100;
const MIN_ARC = Math.PI * 0.8; // a cutaway leaves a little under half
const MIN_HEIGHT_TO_RADIUS = 0.35;
const MAX_HEIGHT_TO_RADIUS = 15; // taller than this is a mast, too thin to read
const MIN_RADIUS_TO_EXTENT = 0.12; // booms and arrays can reach far past the hull
const MAX_FACET_ARC = Math.PI / 4; // wider than this is a flat side, not a curve
const TAU = Math.PI * 2;

function wallFacet(vertices) {
  const [a, b, c] = vertices;
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const length = Math.hypot(...n);
  if (!length || Math.abs(n[2] / length) > 0.05) return null;

  const cx = vertices.reduce((s, p) => s + p[0], 0) / vertices.length;
  const cy = vertices.reduce((s, p) => s + p[1], 0) / vertices.length;
  const horizontal = Math.hypot(n[0], n[1]);
  const apothem = (n[0] * cx + n[1] * cy) / horizontal;
  // Outward and radial: this rejects inner walls and flat sides of boxes.
  if (apothem <= 0 || apothem < 0.99 * Math.hypot(cx, cy)) return null;

  const middle = Math.atan2(cy, cx);
  const offsets = vertices.map((p) => {
    const d = Math.atan2(p[1], p[0]) - middle;
    return d - TAU * Math.round(d / TAU);
  });
  if (Math.max(...offsets) - Math.min(...offsets) > MAX_FACET_ARC) return null;
  const z = vertices.map((p) => p[2]);
  return {
    apothem,
    radius: Math.max(...vertices.map((p) => Math.hypot(p[0], p[1]))),
    from: middle + Math.min(...offsets),
    to: middle + Math.max(...offsets),
    z0: Math.min(...z),
    z1: Math.max(...z),
  };
}

// Longest run of true values; `wrap` joins the end of the list to its start.
function longestRun(flags, wrap) {
  const n = flags.length;
  if (flags.every(Boolean)) return { start: 0, length: n };
  let best = { start: 0, length: 0 };
  let length = 0;
  for (let i = 0; i < (wrap ? n * 2 : n); i++) {
    length = flags[i % n] ? length + 1 : 0;
    if (length > best.length) best = { start: (i - length + 1) % n, length };
  }
  return best;
}

function surface(facets) {
  const bottom = Math.min(...facets.map((f) => f.z0));
  const top = Math.max(...facets.map((f) => f.z1));
  if (top <= bottom) return null;
  const step = (top - bottom) / SLICES;
  const grid = Array.from({ length: SLICES }, () => new Array(SECTORS).fill(false));

  for (const f of facets) {
    // A sector counts when its middle is on the wall; rounding outward would
    // carry the label a sector past a cut edge.
    const first = Math.ceil((f.from / TAU) * SECTORS - 0.5 - 1e-6);
    const last = Math.floor((f.to / TAU) * SECTORS - 0.5 + 1e-6) + 1;
    for (let row = 0; row < SLICES; row++) {
      const z = bottom + (row + 0.5) * step;
      if (z < f.z0 || z > f.z1) continue;
      for (let s = first; s < last; s++) grid[row][((s % SECTORS) + SECTORS) % SECTORS] = true;
    }
  }

  const rows = longestRun(
    grid.map((row) => row.filter(Boolean).length >= SECTORS * 0.4),
    false,
  );
  if (!rows.length) return null;
  const band = grid.slice(rows.start, rows.start + rows.length);
  const columns = Array.from(
    { length: SECTORS },
    (_, s) => band.filter((row) => row[s]).length >= band.length * 0.7,
  );
  const arc = longestRun(columns, true);

  return {
    radius: Math.max(...facets.map((f) => f.radius)),
    z0: bottom + rows.start * step,
    z1: bottom + (rows.start + rows.length) * step,
    thetaStart: (arc.start / SECTORS) * TAU,
    thetaLength: (arc.length / SECTORS) * TAU,
  };
}

export function findHull(polygons) {
  const facets = [];
  let extent = 0;
  for (const { vertices } of polygons) {
    for (const p of vertices) extent = Math.max(extent, Math.abs(p[0]), Math.abs(p[1]));
    const facet = wallFacet(vertices);
    if (facet) facets.push(facet);
  }
  facets.sort((a, b) => a.apothem - b.apothem);

  let best = null;
  let bestArea = 0;
  for (let i = 0, j = 0; i < facets.length; i = j) {
    while (j < facets.length && facets[j].apothem <= facets[i].apothem * 1.004) j++;
    if (facets[i].apothem < extent * MIN_RADIUS_TO_EXTENT) continue;
    const hull = surface(facets.slice(i, j));
    if (!hull || hull.thetaLength < MIN_ARC) continue;
    const height = hull.z1 - hull.z0;
    if (height < hull.radius * MIN_HEIGHT_TO_RADIUS) continue;
    if (height > hull.radius * MAX_HEIGHT_TO_RADIUS) continue;
    const area = hull.radius * hull.thetaLength * height;
    if (area > bestArea) [best, bestArea] = [hull, area];
  }
  return best;
}
