import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';
import { stlBytes, stlFileName, isPrintable, PRINT_SCALES, DEFAULT_PRINT_SCALE } from '../exportStl';

const require = createRequire(import.meta.url);
const jscad = require('@jscad/modeling');
const serializer = require('@jscad/stl-serializer');

const triangles = (b) => new DataView(b.buffer, b.byteOffset).getUint32(80, true);
// min/max of every vertex coordinate: 50 bytes a triangle after the 84-byte header
function span(b) {
  const v = new DataView(b.buffer, b.byteOffset);
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let t = 0; t < triangles(b); t++) {
    for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) {
      const x = v.getFloat32(84 + t * 50 + 12 + k * 12 + a * 4, true);
      lo[a] = Math.min(lo[a], x); hi[a] = Math.max(hi[a], x);
    }
  }
  return hi.map((h, i) => h - lo[i]);
}

describe('stlBytes', () => {
  const cube = jscad.primitives.cuboid({ size: [100, 100, 100] }); // 1 m

  it('writes a binary STL: 80-byte header, count, 50 bytes a triangle', () => {
    const b = stlBytes(jscad, serializer, [cube]);
    expect(b.byteLength).toBe(84 + triangles(b) * 50);
    expect(triangles(b)).toBe(12);
  });

  it('prints 1 m as 10 mm at the default 1:100, and 5 or 20 mm at 1:200 or 1:50', () => {
    expect(DEFAULT_PRINT_SCALE).toBe(100);
    expect(PRINT_SCALES).toEqual([50, 100, 200]);
    for (const [ratio, mm] of [[100, 10], [200, 5], [50, 20]]) {
      span(stlBytes(jscad, serializer, [cube], ratio)).forEach((d) => expect(d).toBeCloseTo(mm, 3));
    }
  });

  it('keeps separate parts in the one file and skips 2D shapes', () => {
    const b = stlBytes(jscad, serializer, [[cube, jscad.primitives.cuboid({ size: [10, 10, 10] })], jscad.primitives.circle({ radius: 5 }), null]);
    expect(triangles(b)).toBe(24);
  });

  it('refuses a model with no solids', () => {
    expect(() => stlBytes(jscad, serializer, [jscad.primitives.circle({ radius: 5 })])).toThrow(/nothing to print/);
  });
});

describe('stlFileName', () => {
  it('uses the page slug, the mode param and the scale, not the emoji label', () => {
    expect(stlFileName('/models/starhome.jscad.js', { label: '🌕 Exterior', params: { mode: 'exterior' } }, 200)).toBe('starhome-exterior-1to200.stl');
    expect(stlFileName(undefined, undefined)).toBe('model-model-1to100.stl');
  });
});

describe('isPrintable', () => {
  it('hides cut-open modes and honours printable:false', () => {
    expect(isPrintable({ params: { mode: 'exterior' } })).toBe(true);
    expect(isPrintable({ params: { mode: 'descent' } })).toBe(true);
    for (const m of ['interior', 'cutaway', 'section']) expect(isPrintable({ params: { mode: m } })).toBe(false);
    expect(isPrintable({ params: { mode: 'exterior' }, printable: false })).toBe(false);
    expect(isPrintable(undefined)).toBe(false);
  });
});
