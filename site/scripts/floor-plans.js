// Deck floor plans cut straight from the 3D models, so they are to scale and
// cannot drift from the viewer. Each plan looks down on a section 1.5 m above
// the deck: what the plane cuts is hatched, what lies below is outlined, and
// hidden lines are removed.
'use strict';

const fs = require('fs');
const path = require('path');
const jscad = require('@jscad/modeling');

const M = 100; // model units per metre
const CUT = 1.5 * M;
const R = 4.5 * M;
const WALL = 0.15 * M;
const HATCH_W = 2.0 * M;
const MODELS = path.resolve(__dirname, '../static/models');

// Keep every fitting as its own solid: union would merge them into one outline.
const separate = { ...jscad, booleans: { ...jscad.booleans, union: (...a) => a.flat(Infinity) } };

// Load a model and reach the zone builders it does not export.
function load(name, expose = []) {
  const module = { exports: {} };
  const source = fs.readFileSync(path.join(MODELS, `${name}.jscad.js`), 'utf8');
  const tail = expose.length ? `\nmodule.exports.zones = { ${expose.join(', ')} }` : '';
  new Function('require', 'module', 'exports', source + tail)(
    (id) => (id === '@jscad/modeling' ? separate : load(id)),
    module,
    module.exports,
  );
  return module.exports;
}

const circle = (radius) => jscad.primitives.circle({ radius, segments: 96 });
const loops = (g) =>
  jscad.geometries.geom2
    .toOutlines(g)
    .filter((o) => o.length > 2);
const empty = (g) => loops(g).length === 0;

// Visible outlines of the solids on one deck, highest first.
function deckShapes(solids, floor) {
  const inside = circle(R - WALL);
  const items = solids
    .flat(Infinity)
    .map((s) => ({ s, box: jscad.measurements.measureBoundingBox(s) }))
    .filter(({ box }) => box[0][2] < floor + CUT && box[1][2] > floor + 2)
    .sort((a, b) => b.box[1][2] - a.box[1][2]);
  let covered = null;
  const out = [];
  for (const { s, box } of items) {
    const foot = jscad.booleans.intersect(jscad.extrusions.project({}, s), inside);
    if (empty(foot)) continue;
    const seen = covered ? jscad.booleans.subtract(foot, covered) : foot;
    if (!empty(seen)) out.push({ loops: loops(seen), cut: box[1][2] > floor + CUT });
    covered = covered ? jscad.booleans.union(covered, foot) : foot;
  }
  return out;
}

// Hull wall in section, with the hatchways open on the deck that has them.
function hullShape(portAngles) {
  let ring = jscad.booleans.subtract(circle(R), circle(R - WALL));
  for (const a of portAngles) {
    const gap = jscad.primitives.rectangle({ size: [1.2 * M, HATCH_W], center: [R - 0.2 * M, 0] });
    ring = jscad.booleans.subtract(ring, jscad.transforms.rotateZ(a, gap));
  }
  return loops(ring);
}

const HALF = Math.PI / 2;
const FOUR_PORTS = [0, HALF, 2 * HALF, 3 * HALF];
const TWO_PORTS = [0, 2 * HALF];

// decks: [title, floor height (m above ground), zone builders, callouts]
// callouts: [numeral, label, x, y, degrees?] in model metres; the angle places
// the numeral when the radial default would collide with a neighbour.
const MODULES = [
  {
    name: 'starlab-floors',
    title: 'FIG. 1 — Starlab deck plans',
    model: 'starlab',
    ports: TWO_PORTS,
    ladder: [3.2, -1.8],
    decks: [
      ['(a) Main lab', 1.55, ['labBenches'], [[200, 'Lab benches with equipment', -2.3, -2, 195], [202, 'Fume hood', 0, -3.9], [204, 'Gas manifold rack', -3.3, -2.75, 232]]],
      ['(b) Clean room', 8.1, ['cleanRoom'], [[206, 'Clean room, double wall and airlock foyer', -2, -3.6], [208, 'Optical bench', -0.5, -2.8]]],
      ['(c) Sample archive', 11.1, ['sampleArchive'], [[210, 'Core-tube racks', -2.5, -2.5], [212, 'Data terminal wall', 3.5, -2.5]]],
      ['(d) Instruments', 14.1, ['instrumentZone'], [[214, 'Electron microscope', -2, -2.5], [216, 'XRF cabinet', 2, -2.5], [218, 'Diffractometer gantry', 1.2, -3.5]]],
    ],
  },
  {
    name: 'starhospital-floors',
    title: 'FIG. 1 — Starhospital deck plans',
    model: 'starhospital',
    ports: FOUR_PORTS,
    decks: [
      ['(a) Trauma bay', 1.55, ['traumaBay'], [[220, 'Treatment stretcher', -1.8, -1.6], [222, 'Crash cart', 3.2, -3.2]]],
      ['(b) Surgical suite', 5.9, ['surgicalSuite'], [[224, 'Operating table', 0, -1.6], [226, 'Robot arm column', -2, -0.5], [228, 'Anaesthetic tower', 2, -0.8], [230, 'Scrub sink', -3, -3]]],
      ['(c) Diagnostics', 10.1, ['diagnosticSuite'], [[232, 'CT scanner and bed', 1.4, -1.5, 15], [234, 'X-ray panel', -3.8, -2], [236, 'Ultrasound trolley', 2.8, -2.8]]],
      ['(d) Recovery ward', 13.6, ['recoveryWard'], [[238, 'Recovery beds (four)', -2.5, -1.6], [240, 'Isolation cubicles (two)', 1.5, -3.8]]],
      ['(e) Pharmacy', 16.6, ['pharmacyBay'], [[242, 'Medicine shelving', 2, -3.5], [244, 'Cold drug storage', -3.5, -2.8], [246, 'Dispensary counter', 0, -2.2]]],
    ],
  },
  {
    name: 'staroffice-floors',
    title: 'FIG. 1 — Staroffice deck plans',
    model: 'staroffice',
    ports: FOUR_PORTS,
    decks: [
      ['(a) Operations centre', 1.55, ['moc'], [[270, 'Display wall', -2.69, -2.69], [272, 'Operator consoles', -1.13, -2.83]]],
      ['(b) Workroom', 9.3, ['workroom'], [[274, 'Desks (eight)', -2.5, -2], [276, 'Collaboration table', 0.8, 0, 20], [278, 'Whiteboards', -3.8, 1.5]]],
      ['(c) Server bay', 14.3, ['serverBay'], [[280, 'Server racks (four)', -2, 3.2], [282, 'Antenna electronics', 0.6, 3.5]]],
    ],
  },
];

module.exports = ({ add, view, scaleBar, shape, line, text, ref }) => {
  for (const spec of MODULES) {
    const zones = load(spec.model, [...new Set(spec.decks.flatMap((d) => d[2]))]).zones;
    const rows = Math.ceil(spec.decks.length / 2);
    const rowH = 370;
    const parts = [];
    spec.decks.forEach(([title, floorM, names, callouts], i) => {
      const cx = 180 + (i % 2) * 360;
      const cy = 170 + Math.floor(i / 2) * rowH;
      const v = view(cx, cy, 29 / M);
      const d = (ls) => ls.map((l) => `M${l.map(([x, y]) => `${v.x(x)} ${v.y(y)}`).join('L')}Z`).join('');
      const floor = floorM * M;
      parts.push(shape(d(hullShape(floorM === 1.55 ? spec.ports : [])), 'hatch', { 'fill-rule': 'evenodd' }));
      for (const item of deckShapes(names.map((n) => zones[n]()), floor)) {
        parts.push(shape(d(item.loops), item.cut ? 'cross' : null, { 'fill-rule': 'evenodd', 'stroke-width': 1 }));
      }
      // Ladder: two posts and a rung, where the model puts it.
      if (spec.ladder) {
        const [lx, ly] = spec.ladder.map((m) => m * M);
        for (const s of [-1, 1]) parts.push(shape(d(loops(jscad.primitives.circle({ radius: 6, center: [lx + s * 23, ly] }))), 'cross'));
        parts.push(line(v.x(lx - 23), v.y(ly), v.x(lx + 23), v.y(ly)));
      }
      // Numerals stand off radially from the part they name.
      callouts.forEach(([n, , x, y, deg]) => {
        const a = deg === undefined ? Math.atan2(y, x) : (deg * Math.PI) / 180;
        const out = 5.25 * M;
        parts.push(ref(n, v.x(Math.cos(a) * out), v.y(Math.sin(a) * out), v.x(x * M), v.y(y * M)));
      });
      parts.push(text(cx, cy + 180, title));
    });
    parts.push(scaleBar(view(0, 0, 29 / M), 40, rows * rowH - 8, 2 * M).replace(`>${2 * M} m<`, '>2 m<'));
    add(spec.name, {
      title: spec.title,
      height: rows * rowH + 20,
      parts,
      legend: spec.decks.flatMap((deck) => deck[3].map(([n, label]) => [n, label])),
      note: 'Taken from the 3D model, to scale: hatched parts are cut 1.5 m above the deck',
    });
  }
};
module.exports.MODULES = MODULES;
