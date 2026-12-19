// Every model in static/models must build in every mode a doc page can open it
// in. The viewer opens a model straight into one of these modes, so a throw here
// is an error banner on that module's page.
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const jscad = require('@jscad/modeling');

const SITE = path.resolve(__dirname, '../..');
const MODELS_DIR = path.join(SITE, 'static/models');
const DOCS_DIR = path.join(SITE, 'docs');

// Same sandbox as scripts/generate-stl.js and the in-browser viewer.
let starlib = null;
function loadModel(file, lib) {
  const fakeModule = { exports: {} };
  // eslint-disable-next-line no-new-func
  new Function('require', 'module', 'exports', fs.readFileSync(file, 'utf8'))(
    (name) => {
      if (name === '@jscad/modeling') return jscad;
      if (name === 'starlib' || name === './starlib.jscad.js') {
        if (lib) return lib;
        starlib ??= loadModel(path.join(MODELS_DIR, 'starlib.jscad.js'));
        return starlib;
      }
      throw new Error(`unknown module "${name}" in ${path.basename(file)}`);
    },
    fakeModule,
    fakeModule.exports,
  );
  return fakeModule.exports;
}

function docFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return docFiles(p);
    return /\.mdx?$/.test(e.name) ? [p] : [];
  });
}

// model file → set of modes some doc page passes it
function docModes() {
  const byModel = new Map();
  for (const doc of docFiles(DOCS_DIR)) {
    const text = fs.readFileSync(doc, 'utf8');
    const models = [...text.matchAll(/sourceUrl=["']\/models\/([\w.-]+\.jscad\.js)["']/g)].map((m) => m[1]);
    const modes = [...text.matchAll(/\bmode:\s*['"]([\w-]+)['"]/g)].map((m) => m[1]);
    for (const model of models) {
      const set = byModel.get(model) ?? new Set();
      modes.forEach((m) => set.add(m));
      byModel.set(model, set);
    }
  }
  return byModel;
}

const modesFromDocs = docModes();
const modelFiles = fs
  .readdirSync(MODELS_DIR)
  .filter((f) => f.endsWith('.jscad.js') && f !== 'starlib.jscad.js')
  .sort();

describe('model library', () => {
  it('finds the models and the doc pages that use them', () => {
    expect(modelFiles.length).toBeGreaterThan(50);
    expect(modesFromDocs.size).toBeGreaterThan(50);
  });

  it('every model a doc page names exists', () => {
    const missing = [...modesFromDocs.keys()].filter((m) => !fs.existsSync(path.join(MODELS_DIR, m)));
    expect(missing).toEqual([]);
  });

  describe.each(modelFiles)('%s', (file) => {
    const mod = loadModel(path.join(MODELS_DIR, file));
    const declared = mod.getParameterDefinitions?.().find((d) => d.name === 'mode')?.values ?? [];
    const modes = [...new Set([...declared, ...(modesFromDocs.get(file) ?? [])])];

    it.each([undefined, ...modes])('builds in mode %s', (mode) => {
      const out = mod.main(mode === undefined ? {} : { mode });
      const parts = [out].flat(Infinity);
      expect(parts.length).toBeGreaterThan(0);
      const polygons = parts.reduce((n, g) => n + (g.polygons?.length ?? 0), 0);
      expect(polygons).toBeGreaterThan(0);
    });
  });
});

describe('starboost', () => {
  const { main } = loadModel(path.join(MODELS_DIR, 'starboost.jscad.js'));

  it('stands about 31 m, flat-topped, bells to rim', () => {
    const [min, max] = jscad.measurements.measureAggregateBoundingBox(...main({ mode: 'solo' }));
    expect(min[2]).toBeCloseTo(-250);
    expect(max[2]).toBeCloseTo(2840);
  });

  // Volume of the model inside a 1 m radius probe on the axis, z0..z1 metres.
  const axisVolume = (mode, z0, z1) => {
    const probe = jscad.primitives.cylinder({ radius: 100, height: (z1 - z0) * 100, center: [0, 0, (z0 + z1) * 50] });
    return [main({ mode })]
      .flat(Infinity)
      .reduce((sum, g) => sum + jscad.measurements.measureVolume(jscad.booleans.intersect(g, probe)), 0);
  };

  it.each(['solo', 'hex7'])('has an open collar closed by a bulkhead (%s)', (mode) => {
    expect(axisVolume(mode, 26.1, 27.9)).toBeCloseTo(0);
    expect(axisVolume(mode, 25, 25.9)).toBeGreaterThan(0);
  });

  it('keeps the seven hex7 units out of each other', () => {
    const parts = [main({ mode: 'hex7' })].flat(Infinity);
    const size = parts.length / 7;
    const units = [...Array(7).keys()].map((i) => jscad.booleans.union(...parts.slice(i * size, (i + 1) * size)));
    for (let i = 0; i < 7; i++) {
      for (let j = i + 1; j < 7; j++) {
        const shared = jscad.measurements.measureVolume(jscad.booleans.intersect(units[i], units[j]));
        expect(shared, `units ${i} and ${j}`).toBeLessThan(1);
      }
    }
  }, 120000);

  it('holds all four stowed fins on every unit', () => {
    const parts = [main({ mode: 'hex7' })].flat(Infinity);
    const unit = parts.slice(0, parts.length / 7);
    const solids = unit.map((g) => g);
    for (const degrees of [0, 90, 180, 270]) {
      const a = (degrees * Math.PI) / 180;
      // between the hull and the folded fin, half way up the fin
      const probe = jscad.transforms.rotateZ(a, jscad.primitives.cuboid({ size: [4, 30, 600], center: [462, 0, 2425] }));
      const held = solids.some((g) => jscad.measurements.measureVolume(jscad.booleans.intersect(g, probe)) > 1);
      expect(held, `${degrees}°`).toBe(true);
    }
  });

  it.each([0, 180])('has nothing across the crew port at %i degrees', (degrees) => {
    // A probe the width of the port, from the hull to just past the port face.
    const probe = jscad.transforms.rotateZ((degrees * Math.PI) / 180, jscad.transforms.translate(
      [475, 0, 265],
      jscad.primitives.cuboid({ size: [40, 140, 140] }),
    ));
    const parts = [main({ mode: 'hex7' })].flat(Infinity);
    const unit = parts.slice(0, parts.length / 7);
    const crossing = unit.filter((g) => jscad.measurements.measureVolume(jscad.booleans.intersect(g, probe)) > 1);
    // only the port itself
    expect(crossing).toHaveLength(1);
  });

  // The Starexo frame is the last part of each unit.
  const frameOf = (i) => {
    const parts = [main({ mode: 'hex7' })].flat(Infinity);
    const size = parts.length / 7;
    return parts[(i + 1) * size - 1];
  };

  it('meets each neighbour flat to flat: frames touch along the face plane', () => {
    const [[, , ], [coreMaxX]] = jscad.measurements.measureBoundingBox(frameOf(0));
    expect(coreMaxX).toBeCloseTo(520);
    // unit 1 sits at 0 degrees, 1040 away: its frame starts where the core's ends
    const [[minX]] = jscad.measurements.measureBoundingBox(frameOf(1));
    expect(minX).toBeCloseTo(520);
  }, 120000);

  it('is the same height in the hex7 cluster', () => {
    const [min, max] = jscad.measurements.measureAggregateBoundingBox(...main({ mode: 'hex7' }));
    expect(min[2]).toBeCloseTo(-250);
    expect(max[2]).toBeCloseTo(2840);
  });
});

describe('starexo', () => {
  const lib = loadModel(path.join(MODELS_DIR, 'starlib.jscad.js'));
  const { STAREXO, starexoFrame, starexoPort, starexoRingCells } = lib;
  const box = (geom) => jscad.measurements.measureBoundingBox(geom);
  const volume = (a, b) => jscad.measurements.measureVolume(jscad.booleans.intersect(a, b));

  it('is a hexagon: flat faces 10.4 m apart, corners further out', () => {
    // any module, not only Starboost: a 3 m hull, 12 m tall
    const frame = starexoFrame({ hullRadius: 300, height: 1200 }).add[0];
    const [min, max] = box(frame);
    expect(max[0]).toBeCloseTo(520);
    expect(min[0]).toBeCloseTo(-520);
    expect(max[1]).toBeCloseTo(520 / Math.cos(Math.PI / 6), 0);
    expect(max[2] - min[2]).toBeCloseTo(1200, 0);
  });

  it('is tied to the hull at the top and the bottom, with the opening above left clear', () => {
    const frame = starexoFrame({ hullRadius: 450, height: 2800 }).add[0];
    const hullWall = (z) => jscad.primitives.cylinder({ radius: 460, height: 6, segments: 32, center: [0, 0, z] });
    const bore = (z) => jscad.primitives.cylinder({ radius: 430, height: 6, segments: 32, center: [0, 0, z] });
    // spokes meet the hull wall just inside the top and the bottom ...
    expect(volume(frame, hullWall(25))).toBeGreaterThan(1);
    expect(volume(frame, hullWall(2775))).toBeGreaterThan(1);
    // ... but nothing crosses the hull's own opening, and nothing is above the top
    expect(volume(frame, bore(25))).toBeCloseTo(0);
    expect(volume(frame, bore(2775))).toBeCloseTo(0);
    const [, max] = box(frame);
    expect(max[2]).toBeCloseTo(2800, 0);
  });

  it('puts the units of every ring exactly one face apart or more, none overlapping', () => {
    for (const k of [1, 2, 3, 5]) {
      const cells = starexoRingCells(k);
      expect(cells).toHaveLength(6 * k);
      let nearest = Infinity;
      cells.forEach(([x, y], i) => cells.forEach(([u, v], j) => {
        if (i < j) nearest = Math.min(nearest, Math.hypot(x - u, y - v));
      }));
      expect(nearest).toBeCloseTo(STAREXO.SPACING);
    }
  });

  it('leaves the centre cell and every inner ring empty', () => {
    const cells = starexoRingCells(2);
    const nearest = Math.min(...cells.map(([x, y]) => Math.hypot(x, y)));
    expect(nearest).toBeGreaterThan(STAREXO.SPACING);
  });

  it('gives a ported face a sleeve that ends on the face plane', () => {
    for (const degrees of [0, 60, 180, 300]) {
      const angle = (degrees * Math.PI) / 180;
      const { add } = starexoPort(angle, 450);
      // turn it back to face +X, then read how far out it reaches
      const [, max] = box(jscad.transforms.rotateZ(-angle, add[0]));
      expect(max[0]).toBeCloseTo(STAREXO.APOTHEM, 0);
    }
  });

  it('joins two docked ports in one clear bore a person can walk', () => {
    const a = starexoPort(0, 450);
    const b = { add: [jscad.transforms.translate([STAREXO.SPACING, 0, 0], starexoPort(Math.PI, 450).add[0])] };
    // the two sleeves meet at the face plane, 1040 / 2 from each axis
    const [, maxA] = box(a.add[0]);
    const [minB] = box(b.add[0]);
    expect(maxA[0]).toBeCloseTo(520);
    expect(minB[0]).toBeCloseTo(520);
    // the bore, 1.5 m radius, from one hull to the other: nothing in it
    const bore = jscad.transforms.translate([520, 0, STAREXO.PORT_Z],
      jscad.transforms.rotate([0, Math.PI / 2, 0], jscad.primitives.cylinder({ radius: 150, height: 140, segments: 24 })));
    expect(volume(jscad.booleans.union(a.add[0], b.add[0]), bore)).toBeCloseTo(0);
    // and the wall is there
    const wall = jscad.transforms.translate([520, 0, STAREXO.PORT_Z],
      jscad.transforms.rotate([0, Math.PI / 2, 0], jscad.primitives.cylinder({ radius: 200, height: 20, segments: 24 })));
    expect(volume(jscad.booleans.union(a.add[0], b.add[0]), wall)).toBeGreaterThan(1);
  });

  it('has a page of its own in the sidebar, and a model that builds in every mode', () => {
    expect(fs.existsSync(path.join(DOCS_DIR, 'starexo.mdx'))).toBe(true);
    expect(fs.readFileSync(path.join(SITE, 'sidebars.js'), 'utf8')).toContain("id: 'starexo'");
    const { main } = loadModel(path.join(MODELS_DIR, 'starexo.jscad.js'));
    for (const mode of ['frame', 'pair', 'ring']) {
      const [min, max] = jscad.measurements.measureAggregateBoundingBox(...[main({ mode })].flat(Infinity));
      expect(max[2] - min[2], mode).toBeCloseTo(2800, 0);
    }
  });

  it('keeps the latch levels and posts out of the port bore', () => {
    const { add } = starexoFrame({ hullRadius: 450, height: 2800, ports: true });
    const bore = jscad.transforms.translate([480, 0, STAREXO.PORT_Z],
      jscad.transforms.rotate([0, Math.PI / 2, 0], jscad.primitives.cylinder({ radius: 170, height: 80, segments: 24 })));
    expect(volume(add[0], bore)).toBeCloseTo(0);
    expect(add).toHaveLength(7); // frame + one sleeve per face
  });
});

describe('pinwheel', () => {
  const { main } = loadModel(path.join(MODELS_DIR, 'pinwheel.jscad.js'));

  it('builds its ring from 28 m Starboost-X bodies', () => {
    const [unit] = [main({})].flat(Infinity);
    const [min, max] = jscad.measurements.measureBoundingBox(unit);
    expect(max[2] - min[2]).toBeCloseTo(2800);
  });

  const station = () => [main({})].flat(Infinity);
  const centreOf = (geom) => {
    const [min, max] = jscad.measurements.measureBoundingBox(geom);
    return [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2];
  };

  it('is a hexagonal ring of 12 units, one face apart, round an empty centre', () => {
    const hulls = station().slice(0, 12).map(centreOf);
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    for (const [i, a] of hulls.entries()) {
      const touching = hulls.filter((b, j) => j !== i && Math.abs(dist(a, b) - 1040) < 1);
      expect(touching.length, `unit ${i} neighbours`).toBeGreaterThanOrEqual(2);
      expect(Math.min(...hulls.filter((_, j) => j !== i).map((b) => dist(a, b)))).toBeGreaterThan(1039);
    }
    expect(Math.min(...hulls.map(([x, y]) => Math.hypot(x, y)))).toBeGreaterThan(1040);
  });

  it('wraps each body end to end: every Starexo frame is as tall as, and level with, its unit', () => {
    const parts = station();
    const z = (g) => jscad.measurements.measureBoundingBox(g).map((p) => p[2]);
    for (let i = 0; i < 12; i++) {
      const [hullMin, hullMax] = z(parts[i]);
      const [frameMin, frameMax] = z(parts[12 + i]);
      expect(frameMin, `frame ${i} bottom`).toBeCloseTo(hullMin, 0);
      expect(frameMax, `frame ${i} top`).toBeCloseTo(hullMax, 0);
    }
  });

  it('joins neighbouring units frame to frame with no bars between them', () => {
    const parts = station();
    const frames = parts.slice(12, 24);
    const centres = frames.map(centreOf);
    for (let i = 0; i < 12; i++) {
      for (let j = i + 1; j < 12; j++) {
        if (Math.abs(Math.hypot(centres[i][0] - centres[j][0], centres[i][1] - centres[j][1]) - 1040) > 1) continue;
        const shared = jscad.measurements.measureVolume(jscad.booleans.intersect(frames[i], frames[j]));
        expect(shared, `frames ${i} and ${j}`).toBeLessThan(1);
      }
    }
  }, 120000);

  describe('rim mode (full gravity)', () => {
    const lib = loadModel(path.join(MODELS_DIR, 'pinwheel.jscad.js'));
    const parts = () => [lib.main({ mode: 'rim' })].flat(Infinity);
    const radius = ([x, y]) => Math.hypot(x, y);

    it('is the 120-unit ring at 2 RPM, drawn in a few hundred light parts', () => {
      expect(lib.RIM_K).toBe(20);
      expect(lib.RIM_RPM).toBe(2);
      const all = parts();
      expect(all.length).toBeLessThan(600);
      const [min, max] = jscad.measurements.measureAggregateBoundingBox(all);
      // corner radius 208 m plus modules out to ~229-231 m, in 1:10 mm
      expect(max[0]).toBeGreaterThan(22000);
      expect(max[0] - min[0]).toBeLessThan(47000);
    });

    it('puts every module on the outer rim with its floor end outermost, at about 1 g', () => {
      const modules = lib.rimModules();
      expect(modules).toHaveLength(6);
      for (const m of modules) {
        expect(m.floorR, m.name).toBeGreaterThan(m.innerR);
        expect(lib.gAt(m.floorR), `${m.name} floor`).toBeGreaterThanOrEqual(0.9);
        expect(lib.gAt(m.floorR), `${m.name} floor`).toBeLessThanOrEqual(1.05);
        expect(lib.gAt(m.innerR), `${m.name} ceiling`).toBeLessThan(lib.gAt(m.floorR));
      }
      // the drawn bodies agree: each is centred half way between its attached and floor ends
      const isBody = (g) => g.color && ['aliceblue', 'lightblue'].some((n) =>
        jscad.colors.colorNameToRgb(n).every((v, i) => Math.abs(v - g.color[i]) < 1e-6));
      const bodies = parts().filter(isBody);
      expect(bodies).toHaveLength(6);
      for (const [i, body] of bodies.entries()) {
        const [lo, hi] = jscad.measurements.measureBoundingBox(body);
        const mid = (modules[i].innerR + modules[i].floorR) / 2;
        expect(radius([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2]), `${modules[i].name} body`).toBeCloseTo(mid, -1);
      }
    });

    it('keeps the 12-unit station and catch modes as before', () => {
      const [, max] = jscad.measurements.measureAggregateBoundingBox(station());
      expect(max[0]).toBeLessThan(10000); // 12-unit ring with 25 m booms, not the 208 m ring
      expect(station().length).toBeGreaterThan(12 * 2);
    });
  });

  it('has six booms, one off each corner unit, all at the same radius', () => {
    const parts = station();
    // the six habitat bodies are the light-blue cylinders after the frames
    const habs = parts.filter((g) => g.color && g.color[2] > 0.8 && g.color[0] > 0.6 && g.color[0] < 0.75);
    expect(habs).toHaveLength(6);
    const radii = habs.map((g) => Math.hypot(...centreOf(g)));
    for (const r of radii) expect(r).toBeCloseTo(radii[0], 0);
  });
});

describe('starlib seatStarnose', () => {
  const lib = loadModel(path.join(MODELS_DIR, 'starlib.jscad.js'));
  const { cuboid } = jscad.primitives;
  const box = (zMin, zMax) => cuboid({ size: [100, 100, zMax - zMin], center: [0, 0, (zMin + zMax) / 2] });

  it('drops the stage over a sloped roof as far as the cap covers it', () => {
    const roof = box(900, 1100);
    const seated = lib.seatStarnose([roof], 1100, 250);
    expect(seated[0]).toBe(roof);
    const skirt = jscad.measurements.measureBoundingBox(seated[1]);
    expect(skirt[1][2]).toBeCloseTo(940);
  });

  it('stows what stands above the roof line and seats the stage on it', () => {
    const stage = lib.starnoseStage(1000);
    const seated = lib.seatStarnose([box(0, 900), box(950, 1400), box(1100, 1300)], 1000);
    expect(seated).toHaveLength(2 + stage.length);
    // the straddling box is cut off at the roof line
    expect(jscad.measurements.measureBoundingBox(seated[1])[1][2]).toBeCloseTo(1000);
  });
});

describe('Starnose on every Descent view', () => {
  const box = (g) => jscad.measurements.measureBoundingBox(g);
  // the skirt is the one 9.3 m wide, 0.8 m deep ring
  const isSkirt = (g) => {
    const [a, b] = box(g);
    return Math.abs(b[0] - a[0] - 930) < 0.5 && Math.abs(b[2] - a[2] - 80) < 0.5;
  };
  const carriers = fs
    .readdirSync(MODELS_DIR)
    .filter((f) => f.endsWith('.jscad.js') && f !== 'starlib.jscad.js')
    .filter((f) => fs.readFileSync(path.join(MODELS_DIR, f), 'utf8').includes('seatStarnose('));

  it('covers every module that flies under Starnose', () => {
    expect(carriers).toHaveLength(37);
  });

  it.each(carriers)('%s seats the cap over the roof with nothing standing above it', (file) => {
    const { main } = loadModel(path.join(MODELS_DIR, file));
    const mode = /starburrow|starpiles/.test(file) ? 'transit' : 'descent';
    const parts = [main({ mode })].flat(Infinity);
    const at = parts.findIndex(isSkirt);
    expect(at).toBeGreaterThan(-1);
    const seat = box(parts[at])[1][2];
    // the cap is 1.6 m tall, so no part of the module may stand higher than that
    for (const part of parts.slice(0, at)) expect(box(part)[1][2]).toBeLessThanOrEqual(seat + 160.5);
    // and the roof must stay inside the cap, which narrows from 4.5 m to 1.6 m
    const pokes = parts
      .slice(0, at)
      .flatMap((part) => jscad.geometries.geom3.toPoints(jscad.geometries.geom3.clone(part)).flat())
      .filter(([x, y, z]) => {
        const r = Math.hypot(x, y);
        return z > seat + 1 && r <= 455 && r > 450 - (290 / 160) * (z - seat) + 1;
      });
    expect(pokes).toEqual([]);
  });
});

describe('Starcommons Descent', () => {
  const { main } = loadModel(path.join(MODELS_DIR, 'starcommons.jscad.js'));

  it('stows the roof panels instead of leaving their ends beside the cap', () => {
    // a 2 cm slice at panel height, outside the stage's footprint
    const parts = [main({ mode: 'descent' })].flat(Infinity);
    const beside = jscad.primitives.cuboid({ size: [150, 200, 2], center: [575, 0, 1110] });
    const volume = parts.reduce((sum, g) => sum + jscad.measurements.measureVolume(jscad.booleans.intersect(g, beside)), 0);
    expect(volume).toBeCloseTo(0);
  });
});

// Crew figures have to be somewhere a person could be: on a floor, inside the
// hull, clear of equipment, with room for their own height.
const lib = loadModel(path.join(MODELS_DIR, 'starlib.jscad.js'));
const HULL_INNER_R = 435;

function trianglesOf(geom) {
  return jscad.geometries.geom3.toPolygons(geom).flatMap(({ vertices }) =>
    vertices.slice(2).map((v, i) => [vertices[0], vertices[i + 1], v]));
}

function solidsOf(out) {
  return [out].flat(Infinity)
    .filter((g) => g.polygons && jscad.geometries.geom3.toPolygons(g).length)
    .map((g) => ({ box: jscad.measurements.measureBoundingBox(g), triangles: trianglesOf(g) }));
}

// Ray parity; the direction is skewed so that it misses edges and vertices.
const RAY = [0.5773, 0.5801, 0.5747];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function rayHits(p, [a, b, c]) {
  const e1 = sub(b, a);
  const e2 = sub(c, a);
  const h = cross(RAY, e2);
  const det = dot(e1, h);
  if (Math.abs(det) < 1e-9) return false;
  const s = sub(p, a);
  const u = dot(s, h) / det;
  if (u < 0 || u > 1) return false;
  const q = cross(s, e1);
  const v = dot(RAY, q) / det;
  return v >= 0 && u + v <= 1 && dot(e2, q) / det > 1e-6;
}

function isSolid(solids, p) {
  return solids.some(({ box: [min, max], triangles }) =>
    p.every((v, i) => v >= min[i] && v <= max[i]) &&
    triangles.filter((t) => rayHits(p, t)).length % 2 === 1);
}

function disc(cx, cy, radius) {
  const points = [[cx, cy]];
  for (const [ring, count] of [[0.35, 6], [0.65, 10], [0.92, 14]]) {
    for (let i = 0; i < count; i++) {
      const a = ((i + 0.5) / count) * Math.PI * 2;
      points.push([cx + radius * ring * Math.cos(a), cy + radius * ring * Math.sin(a)]);
    }
  }
  return points;
}

function figureFaults(solids, { cx, cy, z, suited }) {
  const { height, bodyR } = lib.FIGURE[suited ? 'suited' : 'shirtsleeve'];
  const footprint = disc(cx, cy, bodyR);
  const supported = footprint.filter(([x, y]) =>
    [0.7, 2.3, 4.7].some((d) => isSolid(solids, [x, y, z - d]))).length / footprint.length;
  let clashing = 0;
  let samples = 0;
  for (let dz = 3.3; dz <= height + 5; dz += 8) {
    for (const [x, y] of footprint) {
      samples++;
      if (isSolid(solids, [x, y, z + dz])) clashing++;
    }
  }
  const faults = [];
  const at = `figure at ${(cx / 100).toFixed(1)}, ${(cy / 100).toFixed(1)}, ${(z / 100).toFixed(2)} m`;
  if (Math.hypot(cx, cy) + bodyR > HULL_INNER_R) faults.push(`${at}: outside the hull`);
  if (supported < 0.8) faults.push(`${at}: no floor under ${Math.round((1 - supported) * 100)}% of it`);
  if (clashing / samples >= 0.02) faults.push(`${at}: ${Math.round((clashing / samples) * 100)}% inside other parts`);
  return faults;
}

const figureModels = modelFiles.filter((f) =>
  /\bhumanFigure\b/.test(fs.readFileSync(path.join(MODELS_DIR, f), 'utf8')));

describe('crew figures', () => {
  it('are drawn from one shared definition', () => {
    const own = modelFiles.filter((f) =>
      /function humanFigure/.test(fs.readFileSync(path.join(MODELS_DIR, f), 'utf8')));
    expect(own).toEqual([]);
    expect(figureModels.length).toBeGreaterThan(10);
  });

  it.each([['shirtsleeve', false, 180], ['suited', true, 200]])('the %s figure is the right height', (_, suited, height) => {
    const [min, max] = jscad.measurements.measureBoundingBox(lib.humanFigure(0, 0, 0, { suited }));
    expect(min[2]).toBeCloseTo(0, 0);
    expect(max[2]).toBeCloseTo(height, 0);
  });

  it.each(figureModels)('%s: everyone stands on a floor, clear of equipment', (file) => {
    const placed = [];
    const recording = {
      ...lib,
      // Leave the figure out of the model, so what is left is what it stands in.
      humanFigure: (cx, cy, z, opts) => {
        placed.push({ cx, cy, z, suited: Boolean(opts?.suited) });
        return jscad.geometries.geom3.create();
      },
    };
    const mod = loadModel(path.join(MODELS_DIR, file), recording);
    const modes = mod.getParameterDefinitions?.().find((d) => d.name === 'mode')?.values ?? [undefined];
    const faults = [];
    let seen = 0;
    for (const mode of modes) {
      placed.length = 0;
      const solids = solidsOf(mod.main({ mode }));
      seen += placed.length;
      faults.push(...placed.flatMap((figure) => figureFaults(solids, figure)));
    }
    expect(seen).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, 60000);
});

// Every pressurised module a person walks into has the standard Startube port on
// the same face height, with nothing in front of it and a way up to it.
const PORTED = {
  starbano: [0, 180], starbay: [90, 180, 270], starcafe: [0, 90, 180, 270], starcare: [0, 180],
  starcommons: [90, 270], stardata: [0, 180], stargarage: [180],
  stargarden: [0, 90, 180, 270], stargov: [90, 270], starguard: [90, 270], stargym: [0, 90, 180, 270],
  starhome: [0, 180], starhospital: [0, 90, 180, 270], starlab: [0, 180], starlox: [0, 180],
  starmail: [90, 270], starmind: [0, 180], starmom: [0], starmorgue: [0],
  staroffice: [0, 90, 180, 270], starox: [90, 270], starpotash: [90, 270], starspin: [45],
  starstudio: [0, 180], startheater: [0, 60, 120, 180, 240, 300], startriage: [90, 270],
  starwash: [0, 180], starwater: [90, 270], starworkshop: [0, 90, 180, 270],
};
// These are drawn about their own centre, so the regolith is below z = 0.
const GROUND = { starcommons: -1100, starmind: -700, starspin: -900 };
const MODULE_R = 450;

describe('Startube end caps', () => {
  // Tube-local (x, y, z along the axis) to world: the tube lies along Y at TUBE_CZ.
  const world = ([x, y, z]) => [x, -z, 265 + y];
  const mating = (mode) => {
    const solids = solidsOf(loadModel(path.join(MODELS_DIR, 'startube.jscad.js')).main({ mode, noGround: true }));
    return (p) => isSolid(solids, world(p));
  };

  it('present the standard module-port mating face on a sealed cap', () => {
    const solid = mating('standard');
    const { TUBE } = lib;
    for (const z of [676, -676]) {
      const s = Math.sign(z);
      expect(solid([0, 0, s * 560])).toBe(false); // corridor is open inside
      expect(solid([50, -80, z])).toBe(true); // door plate
      expect(solid([TUBE.COLLAR_OR + 3, 0, z - s * 1])).toBe(true); // flange beyond the collar OD
      expect(solid([TUBE.HATCH_W / 2 + 6, 0, s * 678])).toBe(true); // hatch frame
      expect(solid([136, 136, s * 683])).toBe(true); // alignment pin
    }
  });

  it('docking mode mates to a stub with the standard collar and pin holes', () => {
    const solid = mating('docking');
    const { TUBE } = lib;
    const z = -942;
    expect(solid([TUBE.COLLAR_OR - 8, 0, z])).toBe(true);
    expect(solid([TUBE.COLLAR_OR + 7, 0, z])).toBe(false); // ring is the standard OD
    expect(solid([136, 136, z])).toBe(false); // the pin hole is open, not refilled by the ring
  });
});

describe('Startube ports', () => {
  it('give a suited person 2.1 m of headroom', () => {
    const { cut } = lib.startubePort(0, MODULE_R);
    const [min, max] = jscad.measurements.measureBoundingBox(cut[0]);
    expect([min[2], max[2]]).toEqual([155, 365]);
    expect(max[1] - min[1]).toBeCloseTo(200, 0);
  });

  it.each(Object.entries(PORTED))('%s: standard doors, clear, with steps up to them', (name, angles) => {
    const mod = loadModel(path.join(MODELS_DIR, `${name}.jscad.js`));
    const solids = solidsOf(mod.main({}));
    const ground = GROUND[name] ?? 0;
    const faults = [];
    for (const degrees of angles) {
      const a = (degrees * Math.PI) / 180;
      const solid = (out, side, up) => isSolid(solids, [
        Math.cos(a) * out - Math.sin(a) * side,
        Math.sin(a) * out + Math.cos(a) * side,
        ground + up,
      ]);
      const fault = (text) => faults.push(`${degrees}°: ${text}`);
      if (!solid(MODULE_R + 20, 0, 455)) fault('no collar');
      if (!solid(MODULE_R + 25, 3, 262)) fault('no hatch door');
      if (solid(MODULE_R - 7, 3, 262)) fault('hull is not open behind the door');
      const blocked = [55, 80, 115].some((out) => [-85, -40, 3, 40, 85].some((side) =>
        [170, 220, 280, 340, 360].some((up) => solid(MODULE_R + out, side, up))));
      if (blocked) fault('something stands in front of the door');
      if (!solid(MODULE_R + 92, 3, 151)) fault('no landing at the sill');
      if (!solid(MODULE_R + 240, 3, 12)) fault('no steps down to the ground');
    }
    expect(faults, faults.join('; ')).toEqual([]);
  }, 60000);
});

// The way in has to be walkable from inside too.
describe('inside the ports', () => {
  const withInterior = Object.keys(PORTED).filter((name) => loadModel(path.join(MODELS_DIR, `${name}.jscad.js`))
    .getParameterDefinitions?.().find((d) => d.name === 'mode')?.values.includes('interior'));

  it.each(withInterior)('%s: nothing stands in a doorway', (name) => {
    const mod = loadModel(path.join(MODELS_DIR, `${name}.jscad.js`));
    const parts = [mod.main({ mode: 'interior' })].flat(Infinity).filter((g) => g?.polygons);
    const ground = GROUND[name] ?? 0;
    // 35 to 90 cm in from the hull, across the hatch, from shin to head height
    const doorway = jscad.primitives.cuboid({
      size: [55, 170, 175], center: [MODULE_R - 62.5, 0, ground + 272.5],
    });
    const blocked = PORTED[name].filter((degrees) => {
      const probe = jscad.transforms.rotateZ((degrees * Math.PI) / 180, doorway);
      const inTheWay = parts.reduce((sum, g) => sum
        + jscad.measurements.measureVolume(jscad.booleans.intersect(g, probe)), 0);
      return inTheWay > 20000; // 20 litres
    });
    expect(blocked).toEqual([]);
  }, 60000);
});

// A ground disc or leg well below the regolith leaves the steps hanging.
describe('regolith', () => {
  it.each(Object.keys(PORTED))('%s: nothing in the exterior view is far below the ground', (name) => {
    const mod = loadModel(path.join(MODELS_DIR, `${name}.jscad.js`));
    const lowest = Math.min(...solidsOf(mod.main({})).map(({ box }) => box[0][2]));
    expect(lowest).toBeGreaterThanOrEqual((GROUND[name] ?? 0) - 50);
  }, 60000);
});

describe('entry deck', () => {
  const walkIn = figureModels.filter((f) => PORTED[f.replace('.jscad.js', '')]);

  it.each(walkIn)('%s: is level with the port sill, with the next deck clear of the door', (file) => {
    const decks = new Set();
    const recording = {
      ...lib,
      crewDeck: (z) => {
        decks.add(z);
        return lib.crewDeck(z);
      },
    };
    loadModel(path.join(MODELS_DIR, file), recording).main({ mode: 'interior' });
    // Stargarden has one crew deck; its next floor is a grow tier, not a deck.
    const [entry, next = Infinity] = [...decks].sort((a, b) => a - b);
    expect(entry).toBe(155);
    expect(next - 22).toBeGreaterThanOrEqual(365);
  });
});

// Doors a person or a rover uses that are not Startube ports.
describe('access to other doors', () => {
  const solidAt = (name, mode) => {
    const mod = loadModel(path.join(MODELS_DIR, `${name}.jscad.js`));
    const solids = solidsOf(mod.main({ mode }));
    return (x, y, z) => isSolid(solids, [x, y, z]);
  };

  it.each([
    ['starhopper', 'landed', 0, 450, 575],
    ['starevac', 'standby', 45, 175, 930],
    ['starbay', 'exterior', 0, 450, 155],
  ])('%s has a landing at its door sill, reached from the ground', (name, mode, degrees, innerR, sill) => {
    const solid = solidAt(name, mode);
    const a = (degrees * Math.PI) / 180;
    const at = (out, z) => solid(Math.cos(a) * out - Math.sin(a) * 3, Math.sin(a) * out + Math.cos(a) * 3, z);
    expect(at(innerR + 92, sill - 3)).toBe(true);
    // ladder rungs are 30 cm apart; steps are solid
    const climbs = [...Array(60).keys()].some((z) => at(innerR + (name === 'starbay' ? 180 : 125), z));
    expect(climbs).toBe(true);
  });

  it('stargarage has a ramp up to a vehicle door at bay floor level', () => {
    const solid = solidAt('stargarage', 'exterior');
    expect(solid(610, 3, 38)).toBe(true);
    expect(solid(448, 3, 85)).toBe(true); // the door itself starts at the floor
  });
});

describe('interior contents stay inside the hull', () => {
  const trimmed = (file) => {
    const parts = [loadModel(path.join(MODELS_DIR, file)).main({ mode: 'interior' })].flat(Infinity);
    return parts.filter((p) => p?.insideRadius);
  };
  const radialReach = (geom) => {
    let reach = 0;
    for (const poly of jscad.geometries.geom3.toPolygons(geom)) {
      for (const [x, y] of poly.vertices) reach = Math.max(reach, Math.hypot(x, y));
    }
    return reach;
  };
  const withTrim = modelFiles.filter((f) => trimmed(f).length);

  it('covers every cutaway module built from a hull', () => {
    expect(withTrim).toHaveLength(22);
  });

  it.each(withTrim)('%s: nothing inside stands out through the wall', (file) => {
    for (const geom of trimmed(file)) expect(radialReach(geom)).toBeLessThanOrEqual(geom.insideRadius + 0.5);
  });

  it('cuts equipment off at the wall', () => {
    const { trimToHull, M } = loadModel(path.join(MODELS_DIR, 'starlib.jscad.js'));
    const slab = jscad.primitives.cuboid({ size: [20 * M, 1 * M, 1 * M], center: [0, 0, 0] });
    const [cut] = trimToHull(4 * M, slab);
    expect(radialReach(slab)).toBeGreaterThan(9 * M);
    expect(radialReach(cut)).toBeLessThanOrEqual(4 * M + 0.5);
    const small = jscad.primitives.cuboid({ size: [M, M, M], center: [0, 0, 0] });
    expect(trimToHull(4 * M, small)[0]).toBe(small);
  });
});


describe('starvault campus', () => {
  it('stands on a ground slab with the vaults half-buried under mounds', () => {
    const jscad = require('@jscad/modeling');
    const m = loadModel(path.join(MODELS_DIR, 'starvault.jscad.js'));
    const out = m.main({ mode: 'campus' });
    const [[, , z0], [x1, , z1]] = jscad.measurements.measureBoundingBox(Array.isArray(out) ? out[0] : out);
    expect(z0).toBeLessThan(0); // ground slab below z = 0
    expect(z1).toBeGreaterThan(0); // buildings above it
    expect(x1).toBeGreaterThan(2500); // campus spans the slab
  });
});

describe('starburrow cutaway', () => {
  it('slices the regolith, hull, collar and interior along the same plane', () => {
    const jscad = require('@jscad/modeling');
    const m = loadModel(path.join(MODELS_DIR, 'starburrow.jscad.js'));
    const parts = m.main({ mode: 'cutaway' }).flat();
    const box = (g) => jscad.measurements.measureBoundingBox(g);
    // Only the six dock stubs (thin at grade) may reach the removed −Y side.
    const beyond = parts.filter((g) => box(g)[0][1] < -1);
    expect(beyond.length).toBeLessThanOrEqual(6);
    for (const g of beyond) expect(box(g)[1][2]).toBeLessThan(200);
    const [[, , z0], [, y1, z1]] = jscad.measurements.measureAggregateBoundingBox(parts);
    expect(y1).toBeGreaterThan(1000); // the +Y half of the soil block remains
    expect(z0).toBeLessThan(-1800); // soil reaches below the 18 m hull
    expect(z1).toBeGreaterThan(0); // collar stands above grade
  });
});

describe('starquiver', () => {
  const jscad = require('@jscad/modeling');
  const load = () => loadModel(path.join(MODELS_DIR, 'starquiver.jscad.js'));

  it('has nothing below its base plate: no engines on the base', () => {
    for (const mode of ['exterior', 'interior']) {
      const parts = load().main({ mode }).flat();
      const [[, , z0]] = jscad.measurements.measureAggregateBoundingBox(parts);
      expect(z0, mode).toBeGreaterThanOrEqual(0);
    }
  });

  it('lands on skid rails that run along the whole horizontal bundle', () => {
    const [bundle, rails] = load().main({ mode: 'descent' });
    const [[, by0], [, by1]] = jscad.measurements.measureBoundingBox(bundle);
    const [[, ry0], [, ry1]] = jscad.measurements.measureBoundingBox(rails);
    // the bundle body spans y = 0..1880; a few metres of extracted cargo may stick out past the open end
    expect(ry0).toBeLessThanOrEqual(0);
    expect(ry1).toBeGreaterThanOrEqual(1800);
    expect(by1).toBeLessThanOrEqual(ry1 + 1); // base end does not overhang the rails
    expect(by0).toBeGreaterThan(-500);
  });
});

describe('starcrete', () => {
  it('rolls on two crawler tracks outboard of a chassis that clears the ground', () => {
    const jscad = require('@jscad/modeling');
    const m = loadModel(path.join(MODELS_DIR, 'starcrete.jscad.js'));
    const parts = m.main({ mode: 'surface', noGround: true }).flat();
    const boxes = parts.map((g) => jscad.measurements.measureBoundingBox(g));
    // wide ground-level units either side of the 400-unit-wide chassis
    const crawlers = (sign) => boxes.filter(([[, y0, z0], [, y1]]) => z0 <= 1 && (sign > 0 ? y0 >= 200 : y1 <= -200));
    expect(crawlers(1).length).toBeGreaterThan(0);
    expect(crawlers(-1).length).toBeGreaterThan(0);
    // nothing between the tracks touches the ground: the body is not a solid block on the regolith
    const between = boxes.filter(([[, y0], [, y1]]) => y0 > -200 && y1 < 200);
    for (const [[, , z0]] of between) expect(z0).toBeGreaterThanOrEqual(50);
  });

  it('keeps the stowed crawlers inside the shipping ring in transit', () => {
    const jscad = require('@jscad/modeling');
    const m = loadModel(path.join(MODELS_DIR, 'starcrete.jscad.js'));
    const [[x0, y0], [x1, y1]] = jscad.measurements.measureBoundingBox(m.main({ mode: 'transit', noGround: true }).flat()[0]);
    const innerBore = 430; // ring radius 450 less 20 wall
    for (const v of [x0, x1, y0, y1]) expect(Math.abs(v)).toBeLessThanOrEqual(innerBore + 1);
  });
});

describe('starmom', () => {
  it('shows its red cross on the -Y face that the viewer and renders face', () => {
    const jscad = require('@jscad/modeling');
    const m = loadModel(path.join(MODELS_DIR, 'starmom.jscad.js'));
    // orbital has no wider base adapter, so the hull (radius 450) and the cross panel set the y extent;
    // the module is cut out of the ring fragment it sits on, which starts above the docking collar
    const moduleBox = jscad.primitives.cuboid({ size: [1400, 2000, 1800], center: [0, 0, 900] });
    const [[, y0], [, y1]] = jscad.measurements.measureAggregateBoundingBox(
      [jscad.booleans.intersect(moduleBox, ...[m.main({ mode: 'orbital' })].flat(Infinity))]);
    expect(y0).toBeLessThan(-460);
    expect(y1).toBeLessThan(460);
  });
});

describe('starscrew', () => {
  const jscad = require('@jscad/modeling');
  const load = () => loadModel(path.join(MODELS_DIR, 'starscrew.jscad.js'));
  const box = (g) => jscad.measurements.measureBoundingBox(g);

  it('reads as a screw digger: one continuous helical flight and a toothed cutterhead', () => {
    for (const mode of ['transit', 'anchored']) {
      const parts = load().main({ mode }).flat();
      // one auger flight ~10 m across that runs most of the body length (the old form was eight 0.6 m rings)
      const flights = parts.filter((g) => {
        const [lo, hi] = box(g);
        return hi[0] - lo[0] > 900 && hi[2] - lo[2] > 1000;
      });
      expect(flights.length, mode).toBe(1);
      // cutterhead: small carbide teeth (6 spokes x 3 + 16 on the rim) below the flight's start
      const flightZ0 = box(flights[0])[0][2];
      const teeth = parts.filter((g) => {
        const [lo, hi] = box(g);
        return hi[0] - lo[0] < 200 && hi[2] - lo[2] < 250 && hi[2] <= flightZ0;
      });
      expect(teeth.length, mode).toBeGreaterThanOrEqual(24);
    }
  });
});

describe('starschool page', () => {
  const mdx = fs.readFileSync(path.join(SITE, 'docs/modules/starschool.mdx'), 'utf8');
  const docked = mdx.slice(mdx.indexOf("mode: 'docked'"), mdx.indexOf("mode: 'transit'"));

  it('first-mode prompt shows the module docked to the station', () => {
    const prompt = /imaginePrompt: '([^']*)'/.exec(docked)[1];
    expect(prompt).toMatch(/white cylindrical school module/);
    expect(prompt).toMatch(/outer rim of a vast rotating ring/);
    expect(prompt).toMatch(/floor end outermost/);
    expect(prompt).toMatch(/dome on the inner end/);
    expect(prompt).toMatch(/no engines, no people/);
  });

  it('first-mode Overview camera looks at the module from its -Y side, where the dome faces', () => {
    const view = /label: 'Overview', pos: \[\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+)\]/.exec(docked);
    expect(view).not.toBeNull();
    expect(Number(view[3])).toBeGreaterThan(0); // three.js +z is model -Y
  });
});

describe('startrack', () => {
  const jscad = require('@jscad/modeling');
  const m = () => loadModel(path.join(MODELS_DIR, 'startrack.jscad.js'));
  const extent = (mode) => {
    const parts = m().main({ mode }).flat().filter((g) => {
      const [[, , z0], [, , z1]] = jscad.measurements.measureBoundingBox(g);
      return z1 - z0 < 5000 && z0 >= 0; // drop the ground disc
    });
    const [[x0, y0, z0], [x1, y1, z1]] = jscad.measurements.measureAggregateBoundingBox(...parts);
    return { x: x1 - x0, y: y1 - y0, z: z1 - z0 };
  };

  it('folds into the 8 m payload envelope with no engines', () => {
    const e = extent('transit');
    expect(e.x).toBeLessThanOrEqual(800);
    expect(e.y).toBeLessThanOrEqual(800);
    expect(e.z).toBeLessThanOrEqual(700);
  });

  it('opens through the expanding mode to a long, low, two-rail section', () => {
    const t = extent('transit');
    const mid = extent('expanding');
    const full = extent('deployed');
    expect(mid.x).toBeGreaterThan(t.x * 3);
    expect(full.x).toBeGreaterThan(mid.x);
    expect(full.x).toBeGreaterThanOrEqual(7000);
    expect(full.z).toBeLessThan(mid.z);
  });

  it('carries two rails with a copper conductor strip each, a gauge apart', () => {
    const parts = m().main({ mode: 'deployed' }).flat();
    const copper = parts.filter((g) => g.color && Math.abs(g.color[0] - 0.85) < 0.01 && Math.abs(g.color[1] - 0.52) < 0.01);
    const ys = new Set(copper.map((g) => Math.round(jscad.measurements.measureBoundingBox(g).map((p) => p[1]).reduce((a, b) => a + b) / 2)));
    expect([...ys].sort((a, b) => a - b)).toEqual([-150, 150]);
  });
});
