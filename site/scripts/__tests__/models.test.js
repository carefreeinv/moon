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
function loadModel(file) {
  const fakeModule = { exports: {} };
  // eslint-disable-next-line no-new-func
  new Function('require', 'module', 'exports', fs.readFileSync(file, 'utf8'))(
    (name) => {
      if (name === '@jscad/modeling') return jscad;
      if (name === 'starlib' || name === './starlib.jscad.js') {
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

  it('is the same height in the hex7 cluster', () => {
    const [min, max] = jscad.measurements.measureAggregateBoundingBox(...main({ mode: 'hex7' }));
    expect(min[2]).toBeCloseTo(-250);
    expect(max[2]).toBeCloseTo(2840);
  });
});

describe('pinwheel', () => {
  const { main } = loadModel(path.join(MODELS_DIR, 'pinwheel.jscad.js'));

  it('builds its ring from 28 m Starboost-X bodies', () => {
    const [unit] = [main({})].flat(Infinity);
    const [min, max] = jscad.measurements.measureBoundingBox(unit);
    expect(max[2] - min[2]).toBeCloseTo(2800);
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
