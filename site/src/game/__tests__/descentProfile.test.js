import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { descentFraction, STEADY_TIME } = require('../descentProfile');

describe('descentFraction', () => {
  it('starts at the top and ends on the ground', () => {
    expect(descentFraction(0)).toBe(0);
    expect(descentFraction(1)).toBeCloseTo(1, 10);
  });

  it('never goes back up: the lander descends once', () => {
    let previous = -Infinity;
    for (let i = 0; i <= 1000; i++) {
      const f = descentFraction(i / 1000);
      expect(f, `at ${i / 1000}`).toBeGreaterThanOrEqual(previous);
      previous = f;
    }
  });

  it('does not reach the ground before the braking phase is over', () => {
    expect(descentFraction(STEADY_TIME)).toBeLessThan(1);
    expect(descentFraction(0.95)).toBeLessThan(1);
  });

  it('has no jump where the steady phase hands over to braking', () => {
    const eps = 1e-6;
    expect(Math.abs(descentFraction(STEADY_TIME + eps) - descentFraction(STEADY_TIME - eps))).toBeLessThan(1e-4);
  });

  it('slows to a stop at touchdown', () => {
    const step = 1e-4;
    const speedEnd = (descentFraction(1) - descentFraction(1 - step)) / step;
    const speedSteady = (descentFraction(0.5 + step) - descentFraction(0.5)) / step;
    expect(speedEnd).toBeLessThan(speedSteady * 0.01);
  });

  it('clamps times outside 0..1', () => {
    expect(descentFraction(-1)).toBe(0);
    expect(descentFraction(2)).toBeCloseTo(1, 10);
  });
});
