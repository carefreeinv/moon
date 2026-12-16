import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const jscad = require('@jscad/modeling');
const { main } = require('../../../../static/models/stardig.jscad.js');
const { measureBoundingBox } = jscad.measurements;

describe('stardig', () => {
  // Boom segments are the only parts in this colour.
  const boom = main({ mode: 'operating' }).filter((g) => g.color?.[0] === 0.5 && g.color?.[1] === 0.48);

  it.each([
    [0, 25, 800],
    [1, 40, 600],
  ])('boom segment %i dips %i degrees below horizontal', (i, degrees, length) => {
    const [lo, hi] = measureBoundingBox(boom[i]);
    const a = (degrees * Math.PI) / 180;
    const radius = i === 0 ? 35 : 35 * 0.85;
    expect(hi[0] - lo[0]).toBeCloseTo(length * Math.cos(a) + 2 * radius * Math.sin(a), -1);
    expect(hi[2] - lo[2]).toBeCloseTo(length * Math.sin(a) + 2 * radius * Math.cos(a), -1);
  });
});
