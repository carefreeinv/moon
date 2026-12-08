import { describe, it, expect } from 'vitest';
import {
  km2px,
  ellipseCentre,
  arcAngles,
  apsides,
  headingToCanvasRotation,
} from '../geometry';
import { orbitStateAtM, buildScenario, MU } from '../mechanics';

const a = 2000;
const e = 0.4;
const b = a * Math.sqrt(1 - e * e);

/** Point on the drawn ellipse at canvas angle t (what ctx.ellipse strokes). */
function drawnPoint(t, scale, cx, cy) {
  const c = ellipseCentre(a, e);
  const [ecx, ecy] = km2px(c.x, c.y, scale, cx, cy);
  return [ecx + a * scale * Math.cos(t), ecy + b * scale * Math.sin(t)];
}

describe('ellipse drawing', () => {
  it('the drawn ellipse passes through the spacecraft at every M', () => {
    const c = ellipseCentre(a, e);
    for (let M = 0; M < 2 * Math.PI; M += 0.4) {
      const { x, y } = orbitStateAtM(M, a, e, MU.moon);
      const q = ((x - c.x) / a) ** 2 + (y / b) ** 2;
      expect(q).toBeCloseTo(1, 9);
    }
  });

  it('periapsis is drawn on +x, at a(1 − e) from the focus', () => {
    const [px] = drawnPoint(0, 1, 0, 0);
    expect(px).toBeCloseTo(a * (1 - e), 6);
  });

  it('the upper arc covers the spacecraft on the first half orbit', () => {
    const [start, end] = arcAngles('upper');
    for (const M of [0.2, 1.5, 3.0]) {
      const st = orbitStateAtM(M, a, e, MU.moon);
      const [sx, sy] = km2px(st.x, st.y, 1, 0, 0);
      // canvas angle on the ellipse for this point
      const c = ellipseCentre(a, e);
      let t = Math.atan2((sy - c.y) / b, (sx - c.x) / a);
      if (t < 0) t += 2 * Math.PI;
      expect(t).toBeGreaterThanOrEqual(start);
      expect(t).toBeLessThanOrEqual(end);
    }
  });

  it('the lower arc covers the spacecraft on the second half orbit', () => {
    const [start, end] = arcAngles('lower');
    for (const M of [3.3, 4.5, 6.0]) {
      const st = orbitStateAtM(M, a, e, MU.moon);
      const [sx, sy] = km2px(st.x, st.y, 1, 0, 0);
      const c = ellipseCentre(a, e);
      let t = Math.atan2((sy - c.y) / b, (sx - c.x) / a);
      if (t < 0) t += 2 * Math.PI;
      expect(t).toBeGreaterThanOrEqual(start);
      expect(t).toBeLessThanOrEqual(end);
    }
  });

  it('scenarios name the arc their spacecraft flies', () => {
    expect(buildScenario('hohmann').orbits[2].arc).toBe('upper');
    expect(buildScenario('lunar-insertion').orbits[1].arc).toBe('lower');
  });

  it('apside ticks: periapsis on +x, apoapsis on −x', () => {
    expect(apsides(100, 500)).toEqual([
      { x: 100, label: 'Pe' },
      { x: -500, label: 'Ap' },
    ]);
  });
});

describe('spacecraft heading', () => {
  it('the rotated marker points along the velocity on the canvas', () => {
    for (let M = 0; M < 2 * Math.PI; M += 0.5) {
      const { velAngle } = orbitStateAtM(M, a, e, MU.moon);
      const phi = headingToCanvasRotation(velAngle);
      // marker tip (0, −1) rotated by phi (canvas rotation, y down)
      const tip = [Math.sin(phi), -Math.cos(phi)];
      // velocity direction in canvas coordinates (y flipped)
      const vel = [Math.cos(velAngle), -Math.sin(velAngle)];
      expect(tip[0]).toBeCloseTo(vel[0], 9);
      expect(tip[1]).toBeCloseTo(vel[1], 9);
    }
  });
});
