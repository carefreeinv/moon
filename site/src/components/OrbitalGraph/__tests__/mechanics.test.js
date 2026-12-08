import { describe, it, expect } from 'vitest';
import {
  MU,
  BODY_RADIUS,
  solveEccentricAnomaly,
  trueAnomalyFromEccentric,
  orbitStateAtM,
  orbitalPeriod,
  circularVelocity,
  positionAtTrueAnomaly,
  buildScenario,
} from '../mechanics';

// Numerical tolerance for orbital mechanics comparisons
const EPS    = 1e-8;   // tight — pure math
const EPS_ENG = 1e-3;  // engineering tolerance for derived quantities

// ---------------------------------------------------------------------------
// solveEccentricAnomaly
// ---------------------------------------------------------------------------

describe('solveEccentricAnomaly', () => {
  it('returns M when eccentricity is 0 (circular)', () => {
    for (const M of [0, 0.5, 1.2, Math.PI, 5.0]) {
      expect(solveEccentricAnomaly(M, 0)).toBeCloseTo(M, 8);
    }
  });

  it('satisfies Kepler equation M = E − e·sin(E)', () => {
    const cases = [
      { M: 1.0, e: 0.2 },
      { M: 2.5, e: 0.5 },
      { M: 0.1, e: 0.9 },
      { M: Math.PI, e: 0.6 },
    ];
    for (const { M, e } of cases) {
      const E = solveEccentricAnomaly(M, e);
      expect(E - e * Math.sin(E)).toBeCloseTo(M, 8);
    }
  });

  it('converges for high eccentricity (e = 0.9)', () => {
    const E = solveEccentricAnomaly(0.3, 0.9);
    expect(E - 0.9 * Math.sin(E)).toBeCloseTo(0.3, 6);
  });

  it('is idempotent: same M and e gives same E', () => {
    const E1 = solveEccentricAnomaly(1.5, 0.4);
    const E2 = solveEccentricAnomaly(1.5, 0.4);
    expect(E1).toBe(E2);
  });
});

// ---------------------------------------------------------------------------
// trueAnomalyFromEccentric
// ---------------------------------------------------------------------------

describe('trueAnomalyFromEccentric', () => {
  it('gives ν = 0 at E = 0 (periapsis) for any eccentricity', () => {
    for (const e of [0, 0.3, 0.7]) {
      expect(trueAnomalyFromEccentric(0, e)).toBeCloseTo(0, 8);
    }
  });

  it('gives ν = π at E = π (apoapsis) for any eccentricity', () => {
    for (const e of [0, 0.3, 0.7]) {
      expect(trueAnomalyFromEccentric(Math.PI, e)).toBeCloseTo(Math.PI, 8);
    }
  });

  it('is symmetric: ν(E) = −ν(−E)', () => {
    const E = 1.2, e = 0.5;
    expect(trueAnomalyFromEccentric(E, e)).toBeCloseTo(-trueAnomalyFromEccentric(-E, e), 8);
  });

  it('round-trips through eccentric anomaly back to the same E', () => {
    // ν → E via standard inverse: tan(E/2) = sqrt((1-e)/(1+e)) tan(ν/2)
    // In atan2 form: E = 2 atan2( sqrt(1-e) sin(ν/2), sqrt(1+e) cos(ν/2) )
    const E_in = 1.1, e = 0.4;
    const nu = trueAnomalyFromEccentric(E_in, e);
    const E_back = 2 * Math.atan2(
      Math.sqrt(1 - e) * Math.sin(nu / 2),
      Math.sqrt(1 + e) * Math.cos(nu / 2),
    );
    // atan2 returns in (-π, π]; normalise
    const norm = (a) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    expect(norm(E_back)).toBeCloseTo(norm(E_in), 6);
  });
});

// ---------------------------------------------------------------------------
// orbitStateAtM
// ---------------------------------------------------------------------------

describe('orbitStateAtM', () => {
  const mu = MU.moon;

  it('at M=0 (periapsis), r = a(1−e)', () => {
    const a = 2000, e = 0.3;
    const { r } = orbitStateAtM(0, a, e, mu);
    expect(r).toBeCloseTo(a * (1 - e), 5);
  });

  it('at M=π (apoapsis), r = a(1+e)', () => {
    const a = 2000, e = 0.3;
    const { r } = orbitStateAtM(Math.PI, a, e, mu);
    expect(r).toBeCloseTo(a * (1 + e), 5);
  });

  it('on a circular orbit (e=0), r is constant at a', () => {
    const a = 1837.4;
    const Ms = [0, 0.5, 1.0, 2.0, Math.PI, 4.5];
    for (const M of Ms) {
      const { r } = orbitStateAtM(M, a, 0, mu);
      expect(r).toBeCloseTo(a, 4);
    }
  });

  it('at periapsis (M=0), position is on +x axis (y ≈ 0)', () => {
    const a = 2000, e = 0.3;
    const { x, y } = orbitStateAtM(0, a, e, mu);
    const rp = a * (1 - e);
    expect(x).toBeCloseTo(rp, 4);
    expect(Math.abs(y)).toBeLessThan(1e-6);
  });

  it('vis-viva: v² ≈ μ(2/r − 1/a)', () => {
    const a = 2000, e = 0.4;
    for (const M of [0.3, 1.0, Math.PI]) {
      const { r, v } = orbitStateAtM(M, a, e, mu);
      const vExpected = Math.sqrt(mu * (2 / r - 1 / a));
      expect(v).toBeCloseTo(vExpected, 6);
    }
  });

  it('LLO circular: speed ≈ 1.634 km/s at 100 km altitude', () => {
    const rLLO = BODY_RADIUS.moon + 100;
    const { v } = orbitStateAtM(1.0, rLLO, 0, mu);
    expect(v).toBeCloseTo(1.634, 2);
  });
});

// ---------------------------------------------------------------------------
// orbitalPeriod
// ---------------------------------------------------------------------------

describe('orbitalPeriod', () => {
  it('LLO at 100 km has period ≈ 118 minutes', () => {
    const r = BODY_RADIUS.moon + 100;
    const T = orbitalPeriod(r, MU.moon);
    expect(T / 60).toBeCloseTo(118, 0);  // ≈ 118 min ± 1 min
  });

  it('scales as a^(3/2): doubling a multiplies T by 2^1.5', () => {
    const a1 = 2000, a2 = 4000;
    const T1 = orbitalPeriod(a1, MU.moon);
    const T2 = orbitalPeriod(a2, MU.moon);
    expect(T2 / T1).toBeCloseTo(Math.pow(2, 1.5), 6);
  });

  it('is positive for any valid semi-major axis', () => {
    for (const a of [1000, 2000, 10000]) {
      expect(orbitalPeriod(a, MU.moon)).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// circularVelocity
// ---------------------------------------------------------------------------

describe('circularVelocity', () => {
  it('LLO at 100 km ≈ 1.634 km/s', () => {
    const r = BODY_RADIUS.moon + 100;
    expect(circularVelocity(r, MU.moon)).toBeCloseTo(1.634, 2);
  });

  it('matches vis-viva at e=0: vc = sqrt(μ/r)', () => {
    const r = 2000;
    const vc = circularVelocity(r, MU.moon);
    const { v } = orbitStateAtM(0, r, 0, MU.moon);
    expect(vc).toBeCloseTo(v, 6);
  });

  it('decreases with increasing altitude (higher orbit = slower)', () => {
    const mu = MU.moon;
    const v1 = circularVelocity(BODY_RADIUS.moon + 100,  mu);
    const v2 = circularVelocity(BODY_RADIUS.moon + 500,  mu);
    const v3 = circularVelocity(BODY_RADIUS.moon + 2000, mu);
    expect(v1).toBeGreaterThan(v2);
    expect(v2).toBeGreaterThan(v3);
  });
});

// ---------------------------------------------------------------------------
// buildScenario — structural and numerical checks per scenario
// ---------------------------------------------------------------------------

describe('buildScenario — circular', () => {
  const sc = buildScenario('circular', { altitude: 100, mu: MU.moon, bodyRadius: BODY_RADIUS.moon });

  it('returns exactly one orbit', () => {
    expect(sc.orbits).toHaveLength(1);
  });

  it('orbit has eccentricity 0', () => {
    expect(sc.orbits[0].e).toBe(0);
  });

  it('returns no burns', () => {
    expect(sc.burns).toHaveLength(0);
  });

  it('getState: constant r on circular orbit', () => {
    const r_expected = BODY_RADIUS.moon + 100;
    for (const M of [0, 1, 2, 3, Math.PI]) {
      expect(sc.getState(M).r).toBeCloseTo(r_expected, 3);
    }
  });

  it('equations lists 4 entries', () => {
    const eqs = sc.equations(sc.getState(0.5));
    expect(eqs).toHaveLength(4);
    eqs.forEach((eq) => {
      expect(eq).toHaveProperty('label');
      expect(eq).toHaveProperty('tex');
    });
  });
});

describe('buildScenario — elliptical', () => {
  const sc = buildScenario('elliptical', {
    periapsis: 100, apoapsis: 500, mu: MU.moon, bodyRadius: BODY_RADIUS.moon,
  });
  const rp = BODY_RADIUS.moon + 100;
  const ra = BODY_RADIUS.moon + 500;
  const e  = (ra - rp) / (ra + rp);

  it('returns one orbit with correct eccentricity', () => {
    expect(sc.orbits).toHaveLength(1);
    expect(sc.orbits[0].e).toBeCloseTo(e, 6);
  });

  it('r at periapsis equals rp', () => {
    expect(sc.getState(0).r).toBeCloseTo(rp, 3);
  });

  it('r at apoapsis equals ra', () => {
    expect(sc.getState(Math.PI).r).toBeCloseTo(ra, 3);
  });

  it('speed at periapsis > speed at apoapsis', () => {
    const vp = sc.getState(0).v;
    const va = sc.getState(Math.PI).v;
    expect(vp).toBeGreaterThan(va);
  });

  it('equations lists 5 entries', () => {
    expect(sc.equations(sc.getState(1.0))).toHaveLength(5);
  });
});

describe('buildScenario — hohmann', () => {
  const r1 = BODY_RADIUS.moon + 100;
  const r2 = BODY_RADIUS.moon + 500;
  const sc  = buildScenario('hohmann', {
    periapsis: 100, apoapsis: 500, mu: MU.moon, bodyRadius: BODY_RADIUS.moon,
  });

  it('returns 3 orbits: departure, arrival, transfer', () => {
    expect(sc.orbits).toHaveLength(3);
  });

  it('departure orbit is circular (e=0) at r1', () => {
    expect(sc.orbits[0].e).toBe(0);
    expect(sc.orbits[0].a).toBeCloseTo(r1, 6);
  });

  it('arrival orbit is circular (e=0) at r2', () => {
    expect(sc.orbits[1].e).toBe(0);
    expect(sc.orbits[1].a).toBeCloseTo(r2, 6);
  });

  it('transfer ellipse semi-major axis = (r1+r2)/2', () => {
    const at = (r1 + r2) / 2;
    expect(sc.orbits[2].a).toBeCloseTo(at, 6);
  });

  it('returns 2 burns', () => {
    expect(sc.burns).toHaveLength(2);
  });

  it('Δv1 and Δv2 are both positive', () => {
    const st = sc.getState(0);
    expect(st.dv1).toBeGreaterThan(0);
    expect(st.dv2).toBeGreaterThan(0);
  });

  it('total Δv is dv1 + dv2', () => {
    const { dv1, dv2 } = sc.getState(0);
    const mu = MU.moon;
    const at = (r1 + r2) / 2;
    const vc1 = circularVelocity(r1, mu);
    const vc2 = circularVelocity(r2, mu);
    const vt1 = Math.sqrt(mu * (2 / r1 - 1 / at));
    const vt2 = Math.sqrt(mu * (2 / r2 - 1 / at));
    expect(dv1 + dv2).toBeCloseTo((vt1 - vc1) + (vc2 - vt2), 6);
  });

  it('equations lists 5 entries', () => {
    expect(sc.equations(sc.getState(0.5))).toHaveLength(5);
  });

  // Reference values computed independently (two-body, μ = 4902.8 km³/s²).
  it('pins Δv₁, Δv₂ and the transfer time for 100 → 500 km', () => {
    const st = sc.getState(0);
    expect(st.dv1).toBeCloseTo(0.0782993, 6);
    expect(st.dv2).toBeCloseTo(0.0745328, 6);
    expect(st.Tt / 60).toBeCloseTo(68.7687, 3);  // half the transfer-ellipse period
  });

  it('transfer ends where the arrival circle continues (no jump at M = π)', () => {
    const before = sc.getState(Math.PI - 1e-9);
    const after  = sc.getState(Math.PI + 1e-9);
    expect(before.x).toBeCloseTo(-r2, 3);
    expect(after.x).toBeCloseTo(before.x, 3);
    expect(after.y).toBeCloseTo(before.y, 3);
  });
});

describe('buildScenario — lunar-insertion', () => {
  const sc = buildScenario('lunar-insertion', {
    periapsis: 100, apoapsis: 5000, mu: MU.moon, bodyRadius: BODY_RADIUS.moon,
  });

  it('returns 2 orbits: LLO and approach ellipse', () => {
    expect(sc.orbits).toHaveLength(2);
    expect(sc.orbits[0].e).toBe(0);   // LLO circular
    expect(sc.orbits[1].e).toBeGreaterThan(0); // approach ellipse
  });

  it('returns 1 burn (LOI)', () => {
    expect(sc.burns).toHaveLength(1);
    expect(sc.burns[0].label).toBe('LOI burn');
  });

  it('LOI Δv is negative (retrograde — must slow down)', () => {
    // dv = vLLO_c − vLLO_t; since vt > vc at periapsis of transfer, dv < 0
    const st = sc.getState(0);
    expect(st.dv).toBeLessThan(0);
  });

  it('LOI |Δv| is approximately 0.41 km/s for 100 km LLO / 5000 km apoapsis', () => {
    // rLLO=1837.4 km, rAppr=6737.4 km → at=4287.4 km
    // vLLO_t ≈ 2.048 km/s, vLLO_c ≈ 1.634 km/s → |Δv| ≈ 0.414 km/s
    const st = sc.getState(0);
    expect(st.dv).toBeCloseTo(-0.41421, 5);
  });

  it('LOI burn sits at the approach periapsis, where it meets LLO', () => {
    const burn = sc.burns[0];
    const orb = sc.orbits[burn.orbitIndex];
    const { x, y } = positionAtTrueAnomaly(burn.nu, orb.a, orb.e);
    expect(x).toBeCloseTo(BODY_RADIUS.moon + 100, 6);
    expect(y).toBeCloseTo(0, 6);
  });

  it('approach ends where LLO begins (no jump at the burn)', () => {
    const end = sc.getState(2 * Math.PI - 1e-9);
    const start = sc.getState(0);
    expect(end.x).toBeCloseTo(start.x, 3);
    expect(end.y).toBeCloseTo(start.y, 3);
  });

  it('equations lists 5 entries', () => {
    expect(sc.equations(sc.getState(1.0))).toHaveLength(5);
  });
});

describe('buildScenario — unknown scenario', () => {
  it('falls back to circular when given an unrecognised id', () => {
    const sc = buildScenario('warp-drive', {});
    expect(sc.orbits).toHaveLength(1);
    expect(sc.orbits[0].e).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Constants and velocity direction, pinned to published / independent values
// ---------------------------------------------------------------------------

describe('physical constants', () => {
  it('lunar and terrestrial GM match the published values', () => {
    expect(MU.moon).toBeCloseTo(4902.80, 2);     // JPL DE440
    expect(MU.earth).toBeCloseTo(398600.4, 1);   // IERS / WGS 84: 398600.4418
  });

  it('mean radii match the published values', () => {
    expect(BODY_RADIUS.moon).toBeCloseTo(1737.4, 1);  // IAU WGCCRE
    expect(BODY_RADIUS.earth).toBeCloseTo(6371.0, 1); // IUGG mean radius
  });

  it('Earth: 400 km circular orbit at ≈ 7.6726 km/s', () => {
    expect(circularVelocity(BODY_RADIUS.earth + 400, MU.earth)).toBeCloseTo(7.67260, 4);
  });

  it('Earth: geostationary radius 42 164 km gives one sidereal day (86 164 s)', () => {
    expect(orbitalPeriod(42164, MU.earth)).toBeCloseTo(86164, -1);
  });
});

describe('orbitStateAtM — velocity direction', () => {
  const mu = MU.moon;

  it('pins flight-path angle and heading at a = 2000 km, e = 0.4, M = 0.5', () => {
    // E = 0.781832, ν = 1.123705; tan γ = e·sin ν / (1 + e·cos ν)
    const st = orbitStateAtM(0.5, 2000, 0.4, mu);
    expect(st.nu).toBeCloseTo(1.1237052, 6);
    expect(st.fpa).toBeCloseTo(0.2983272, 6);
    expect(st.velAngle).toBeCloseTo(2.3961743, 6);   // ν + π/2 − γ
  });

  it('velocity is horizontal (perpendicular to r) at periapsis and apoapsis', () => {
    for (const M of [0, Math.PI]) {
      const { nu, fpa, velAngle } = orbitStateAtM(M, 2000, 0.4, mu);
      expect(fpa).toBeCloseTo(0, 9);
      expect(Math.cos(velAngle - nu - Math.PI / 2)).toBeCloseTo(1, 9);
    }
  });

  it('velocity matches the numerical derivative of position', () => {
    const a = 2000, e = 0.4, dM = 1e-6;
    for (const M of [0.3, 1.7, 2.9, 4.2, 5.6]) {
      const s0 = orbitStateAtM(M, a, e, mu);
      const s1 = orbitStateAtM(M + dM, a, e, mu);
      const dir = Math.atan2(s1.y - s0.y, s1.x - s0.x);
      expect(Math.cos(dir - s0.velAngle)).toBeCloseTo(1, 6);
    }
  });
});
