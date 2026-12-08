import { describe, it, expect } from 'vitest';
import { G0, G_MOON, gateAltitudes, velocityProfile, phaseMasses } from '../descent';

const defaults = {
  approachAltitudeKm: 15,
  transitionAltitudeKm: 3,
  hoverAltitudeKm: 0.6,
};
const dv = { initialVelocity: 1650, dvRetro: 1000, dvFlip: 125, dvTerminal: 450, dvLateral: 95 };

describe('constants', () => {
  it('uses standard gravity and lunar surface gravity', () => {
    expect(G0).toBe(9.80665);
    expect(G_MOON).toBeCloseTo(1.62, 2);
  });
});

describe('gateAltitudes', () => {
  it('keeps requested altitudes that are already in order', () => {
    const g = gateAltitudes(defaults);
    expect(g).toMatchObject({ approach: 15, transition: 3, hover: 0.6, terminal: 0.08 });
    expect(g.adjusted).toEqual({ transition: false, hover: false });
  });

  it('holds hover below the flip transition and says so', () => {
    const g = gateAltitudes({ approachAltitudeKm: 8, transitionAltitudeKm: 0.4, hoverAltitudeKm: 2 });
    expect(g.hover).toBeCloseTo(0.35, 9);
    expect(g.adjusted.hover).toBe(true);
  });

  it('keeps the terminal gate below hover, even for a very low hover', () => {
    const g = gateAltitudes({ ...defaults, hoverAltitudeKm: 0.05 });
    expect(g.terminal).toBeLessThan(g.hover);
    expect(g.terminal).toBeCloseTo(0.025, 9);
  });
});

describe('velocityProfile', () => {
  const gates = gateAltitudes(defaults);

  it('default profile touches down softly, with no warnings', () => {
    const p = velocityProfile({ gates, ...dv });
    expect(p.touchdownSpeed).toBeCloseTo(0.51, 2);
    expect(p.warnings).toEqual([]);
  });

  it('pins the speed at each gate (gravity gained, then the phase burn)', () => {
    // Retro: √(1650² + 2·1.62·12000) − 1000 = 661.74 m/s
    const p = velocityProfile({ gates, ...dv });
    expect(p.points.map((x) => x.vel)).toEqual([
      1650,
      expect.closeTo(661.74, 2),
      expect.closeTo(542.59, 2),
      expect.closeTo(94.14, 2),
      expect.closeTo(0.51, 2),
    ]);
  });

  it('coasting gains exactly the energy of the fall', () => {
    const p = velocityProfile({ gates, initialVelocity: 0, dvRetro: 0, dvFlip: 0, dvTerminal: 0, dvLateral: 0 });
    expect(p.touchdownSpeed).toBeCloseTo(Math.sqrt(2 * G_MOON * 15000), 6);
    expect(p.gravityLoss).toBeCloseTo(p.touchdownSpeed, 6);
  });

  it('the minimum delta-v to stop is the energy bound √(v₀² + 2gh₀)', () => {
    const p = velocityProfile({ gates, ...dv });
    expect(p.minimumDv).toBeCloseTo(1664.66, 2);
  });

  it('warns when the phase delta-v cannot bring it down softly', () => {
    const p = velocityProfile({ gates, ...dv, dvRetro: 950, dvTerminal: 420, dvLateral: 110 });
    expect(p.touchdownSpeed).toBeGreaterThan(3);
    expect(p.warnings).toHaveLength(1);
    expect(p.warnings[0]).toMatch(/Touchdown at .* m\/s/);
  });

  it('warns instead of hiding an over-budget phase', () => {
    // Retro and flip leave about 83 m/s at the hover gate; 450 m/s of terminal
    // braking is far more than that.
    const p = velocityProfile({ gates, ...dv, dvRetro: 1300, dvFlip: 300 });
    expect(p.warnings).toHaveLength(1);
    expect(p.warnings[0]).toMatch(/^Terminal braking: 450 m\/s is \d+ m\/s more .*stops above this gate/);
    expect(p.points.every((x) => x.vel >= 0)).toBe(true);
  });
});

describe('phaseMasses', () => {
  it('matches the rocket equation for the whole burn', () => {
    const m = phaseMasses({
      dryMassKg: 100000,
      ispSec: 300,
      reservePct: 0,
      phases: [{ key: 'a', label: 'A', dv: 1000 }],
    });
    // m₀ = m_f·exp(Δv / (Isp·g₀)) = 100 t · e^(1000 / 2941.995) = 140.481 t
    expect(m.wetMassKg).toBeCloseTo(140481.47, 1);
    expect(m.propMassKg).toBeCloseTo(40481.47, 1);
  });

  it('carries the reserve to the end and burns phases in order', () => {
    const m = phaseMasses({
      dryMassKg: 109000,
      ispSec: 355,
      reservePct: 20,
      phases: [
        { key: 'retro', label: 'Retro', dv: 1000 },
        { key: 'lateral', label: 'Lateral', dv: 95 },
      ],
    });
    expect(m.dvReserve).toBeCloseTo(219, 9);
    expect(m.rows.map((r) => r.key)).toEqual(['retro', 'lateral', 'reserve']);
    expect(m.rows.at(-1).endMass).toBeCloseTo(109000, 6);
    for (let i = 1; i < m.rows.length; i++) {
      expect(m.rows[i].startMass).toBe(m.rows[i - 1].endMass);
    }
  });
});
