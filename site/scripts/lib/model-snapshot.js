/**
 * Draw a JSCAD model from one of the viewer's camera presets, with the viewer's
 * lens and background, and return a PNG. This is the reference image for a Grok render.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const jscad = require('@jscad/modeling');
const { encodePng } = require('./png');

// 16:9 is at least as wide as the viewer canvas, so `object-fit: cover` scales
// the render by height there and it lines up with the model underneath.
const WIDTH = 960;
const HEIGHT = 540;
const SUPERSAMPLE = 2;
const FOV = 45; // vertical, as the viewer's camera
const NEAR = 1;
const BACKGROUND = [10, 10, 24];
const DEFAULT_COLOUR = [0xb0 / 255, 0xb8 / 255, 0xc8 / 255];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const SUN = norm([8000, 10000, 6000]);

/** Same CommonJS sandbox as the viewer: models may require jscad and starlib. */
function loadModel(file) {
  const fakeModule = { exports: {} };
  // eslint-disable-next-line no-new-func
  new Function('require', 'module', 'exports', fs.readFileSync(file, 'utf8'))(
    (name) => {
      if (name === '@jscad/modeling') return jscad;
      if (name === 'starlib' || name === './starlib.jscad.js') {
        return loadModel(path.join(path.dirname(file), 'starlib.jscad.js'));
      }
      throw new Error(`unknown module "${name}" in ${path.basename(file)}`);
    },
    fakeModule,
    fakeModule.exports,
  );
  return fakeModule.exports;
}

/** Gap between the model's widest point and the scale figure. */
const FIGURE_GAP = 100;

/** A geometry's polygons as triangles in the viewer's Y-up space. */
function toTriangles(result) {
  const out = [];
  for (const geom of [result].flat(Infinity)) {
    if (!geom?.polygons) continue;
    for (const poly of jscad.geometries.geom3.toPolygons(geom)) {
      const v = poly.vertices.map(([x, y, z]) => [x, z, -y]);
      const colour = poly.color ?? geom.color ?? DEFAULT_COLOUR;
      for (let i = 1; i < v.length - 1; i++) out.push({ v: [v[0], v[i], v[i + 1]], colour });
    }
  }
  return out;
}

/**
 * Triangles of the model, centred on it. A scale figure is added after the
 * centre and size are measured, so it never moves the camera: the render has to
 * line up with the model in the viewer.
 */
function triangles(result, figure, starlib) {
  const out = toTriangles(result);
  if (!out.length) throw new Error('model produced no geometry');
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const { v } of out) {
    for (const p of v) {
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], p[k]);
        hi[k] = Math.max(hi[k], p[k]);
      }
    }
  }
  if (figure) {
    // Viewer Y is the model's Z. Level with the model's centre, off to one side.
    const ground = figure.groundZ ?? lo[1];
    const y = -(lo[2] + hi[2]) / 2;
    out.push(...toTriangles(starlib().humanFigure(hi[0] + FIGURE_GAP, y, ground, { suited: true })));
  }
  const centre = [0, 1, 2].map((k) => (lo[k] + hi[k]) / 2);
  for (const t of out) t.v = t.v.map((p) => sub(p, centre));
  return { list: out, maxDim: Math.max(...[0, 1, 2].map((k) => hi[k] - lo[k])) };
}

/** Clip a camera-space polygon to z >= NEAR (interior views sit inside the hull). */
function clipNear(poly) {
  const out = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    if (a[2] >= NEAR) out.push(a);
    if (a[2] >= NEAR !== b[2] >= NEAR) {
      const t = (NEAR - a[2]) / (b[2] - a[2]);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]);
    }
  });
  return out;
}

function fill(pixels, depth, width, height, [a, b, c], rgb) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (!area) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
  const x1 = Math.min(width - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
  const y1 = Math.min(height - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const wa = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
      const wb = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
      const wc = 1 - wa - wb;
      if (wa < 0 || wb < 0 || wc < 0) continue;
      const inverse = wa * a[2] + wb * b[2] + wc * c[2]; // 1/z, larger is nearer
      const i = y * width + x;
      if (inverse <= depth[i]) continue;
      depth[i] = inverse;
      pixels.set(rgb, i * 3);
    }
  }
}

/** Average each SUPERSAMPLE × SUPERSAMPLE block. */
function downsample(pixels, width, height) {
  const out = new Uint8Array(width * height * 3);
  const n = SUPERSAMPLE;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      for (let k = 0; k < 3; k++) {
        let sum = 0;
        for (let dy = 0; dy < n; dy++) {
          for (let dx = 0; dx < n; dx++) sum += pixels[((y * n + dy) * width * n + x * n + dx) * 3 + k];
        }
        out[(y * width + x) * 3 + k] = Math.round(sum / (n * n));
      }
    }
  }
  return out;
}

/**
 * @param {{modelFile: string, params: object, view: {pos: number[], tgt: number[]}, figure?: object}} entry
 * @returns {Buffer} PNG
 */
function snapshot({ modelFile, params, view, figure }) {
  const { list, maxDim } = triangles(loadModel(modelFile).main({ ...params }), figure,
    () => loadModel(path.join(path.dirname(modelFile), 'starlib.jscad.js')));
  const eye = view.pos.map((n) => n * maxDim);
  const forward = norm(sub(view.tgt.map((n) => n * maxDim), eye));
  const right = norm(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);

  const width = WIDTH * SUPERSAMPLE;
  const height = HEIGHT * SUPERSAMPLE;
  const focal = height / 2 / Math.tan((FOV * Math.PI) / 360);
  const pixels = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i++) pixels.set(BACKGROUND, i * 3);
  const depth = new Float64Array(width * height);

  for (const { v, colour } of list) {
    let normal = norm(cross(sub(v[1], v[0]), sub(v[2], v[0])));
    if (dot(normal, sub(eye, v[0])) < 0) normal = normal.map((n) => -n);
    const light = 0.4 + 0.6 * Math.max(0, dot(normal, SUN));
    const rgb = [0, 1, 2].map((k) => Math.round(Math.min(1, colour[k] * light) * 255));
    const screen = clipNear(
      v.map((p) => {
        const d = sub(p, eye);
        return [dot(d, right), dot(d, up), dot(d, forward)];
      }),
    ).map(([x, y, z]) => [width / 2 + (x / z) * focal, height / 2 - (y / z) * focal, 1 / z]);
    for (let i = 1; i < screen.length - 1; i++) {
      fill(pixels, depth, width, height, [screen[0], screen[i], screen[i + 1]], rgb);
    }
  }
  return encodePng(downsample(pixels, WIDTH, HEIGHT), WIDTH, HEIGHT);
}

module.exports = { snapshot, WIDTH, HEIGHT };
