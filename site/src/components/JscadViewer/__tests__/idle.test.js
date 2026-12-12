import { describe, it, expect } from 'vitest';
import { idlePlan, ORBIT_DELAY_MS, RENDER_RETURN_MS } from '../idle';

const plan = (over) => idlePlan({ idleMs: 0, phase: 'hidden', hasRender: true, canOrbit: true, ...over });

describe('idlePlan', () => {
  it('orbits only after the quiet delay', () => {
    expect(plan({ idleMs: ORBIT_DELAY_MS - 1 }).orbit).toBe(false);
    expect(plan({ idleMs: ORBIT_DELAY_MS }).orbit).toBe(true);
  });

  it('does not orbit under a fully opaque render', () => {
    expect(plan({ idleMs: 10_000, phase: 'opaque' }).orbit).toBe(false);
  });

  it('orbits while the render fades in, and with no render at all', () => {
    expect(plan({ idleMs: 31_000, phase: 'fading' }).orbit).toBe(true);
    expect(plan({ idleMs: 10_000, phase: 'opaque', hasRender: false }).orbit).toBe(true);
  });

  it('does not orbit when orbiting is not allowed', () => {
    expect(plan({ idleMs: 10_000, canOrbit: false }).orbit).toBe(false);
  });

  it('brings the render back only after more than 30 s with a render to show', () => {
    expect(plan({ idleMs: RENDER_RETURN_MS }).fade).toBe(false);
    expect(plan({ idleMs: RENDER_RETURN_MS + 1 }).fade).toBe(true);
    expect(plan({ idleMs: 60_000, hasRender: false }).fade).toBe(false);
    expect(plan({ idleMs: 60_000, phase: 'fading' }).fade).toBe(false);
    expect(plan({ idleMs: 60_000, phase: 'opaque' }).fade).toBe(false);
  });
});
