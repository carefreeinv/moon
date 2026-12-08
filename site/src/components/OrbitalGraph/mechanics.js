/**
 * Keplerian orbital mechanics helpers.
 * All values use kilometres (km) and seconds (s).
 *
 * Perifocal frame throughout: the central body is at the origin, periapsis lies
 * on +x (true anomaly ν = 0), and the orbit is flown anticlockwise (+y side
 * first).
 *
 * Sources for the formulas (two-body problem):
 *   - H. D. Curtis, "Orbital Mechanics for Engineering Students": orbit equation,
 *     vis-viva, Kepler's equation, perifocal position/velocity, Hohmann transfer.
 *   - D. A. Vallado, "Fundamentals of Astrodynamics and Applications": Newton–Raphson
 *     solution of Kepler's equation, flight-path angle.
 * Every exported function is pinned to known values in __tests__/mechanics.test.js.
 */

/**
 * Gravitational parameters GM (km³/s²).
 * Moon: 4902.800 (JPL lunar gravity models / DE440). Earth: 398600.4418
 * (IERS / WGS 84), rounded to 0.1.
 */
export const MU = {
  moon:  4902.8,
  earth: 398600.4,
};

/** Mean radii (km). Moon: IAU WGCCRE 1737.4. Earth: IUGG mean radius 6371.0. */
export const BODY_RADIUS = {
  moon:  1737.4,
  earth: 6371.0,
};

/**
 * Solve Kepler's equation  M = E − e·sin(E)  for eccentric anomaly E
 * using Newton–Raphson iteration.
 *
 * @param {number} M - Mean anomaly (radians)
 * @param {number} e - Eccentricity [0, 1)
 * @param {number} [tol=1e-10] - Convergence tolerance
 * @returns {number} Eccentric anomaly E (radians)
 */
export function solveEccentricAnomaly(M, e, tol = 1e-10) {
  let E = e < 0.8 ? M : Math.PI;
  for (let i = 0; i < 100; i++) {
    const dE = (M - E + e * Math.sin(E)) / (1 - e * Math.cos(E));
    E += dE;
    if (Math.abs(dE) < tol) break;
  }
  return E;
}

/**
 * Convert eccentric anomaly E → true anomaly ν (radians).
 *
 * @param {number} E - Eccentric anomaly (radians)
 * @param {number} e - Eccentricity
 * @returns {number} True anomaly ν (radians)
 */
export function trueAnomalyFromEccentric(E, e) {
  return 2 * Math.atan2(
    Math.sqrt(1 + e) * Math.sin(E / 2),
    Math.sqrt(1 - e) * Math.cos(E / 2),
  );
}

/**
 * Given mean anomaly M, compute the full Keplerian state in the orbit plane.
 *
 * @param {number} M   - Mean anomaly (radians)
 * @param {number} a   - Semi-major axis (km)
 * @param {number} e   - Eccentricity
 * @param {number} mu  - Gravitational parameter (km³/s²)
 * velAngle is the direction of the velocity vector, measured anticlockwise from
 * +x, from the perifocal velocity  v = √(μ/p)·(−sin ν, e + cos ν),  p = a(1 − e²).
 * fpa is the flight-path angle γ above the local horizontal,
 * tan γ = e·sin ν / (1 + e·cos ν); velAngle = ν + π/2 − γ.
 *
 * @returns {{ x: number, y: number, r: number, v: number, nu: number, fpa: number, velAngle: number }}
 */
export function orbitStateAtM(M, a, e, mu) {
  const E  = solveEccentricAnomaly(M, e);
  const nu = trueAnomalyFromEccentric(E, e);
  const r  = a * (1 - e * Math.cos(E));
  const v  = Math.sqrt(mu * (2 / r - 1 / a));
  const x  = r * Math.cos(nu);
  const y  = r * Math.sin(nu);
  const fpa = Math.atan2(e * Math.sin(nu), 1 + e * Math.cos(nu));
  const velAngle = Math.atan2(e + Math.cos(nu), -Math.sin(nu));
  return { x, y, r, v, nu, fpa, velAngle };
}

/**
 * Position on orbit (a, e) at true anomaly ν, from the orbit equation
 * r = a(1 − e²) / (1 + e·cos ν).
 *
 * @returns {{ x: number, y: number, r: number }}
 */
export function positionAtTrueAnomaly(nu, a, e) {
  const r = (a * (1 - e * e)) / (1 + e * Math.cos(nu));
  return { x: r * Math.cos(nu), y: r * Math.sin(nu), r };
}

/**
 * Orbital period via Kepler's third law.
 *
 * @param {number} a  - Semi-major axis (km)
 * @param {number} mu - Gravitational parameter (km³/s²)
 * @returns {number} Period (seconds)
 */
export function orbitalPeriod(a, mu) {
  return 2 * Math.PI * Math.sqrt((a * a * a) / mu);
}

/**
 * Speed on a circular orbit of radius r.
 *
 * @param {number} r  - Orbital radius (km)
 * @param {number} mu - Gravitational parameter (km³/s²)
 * @returns {number} Circular velocity (km/s)
 */
export function circularVelocity(r, mu) {
  return Math.sqrt(mu / r);
}

/**
 * Build a scenario descriptor from a scenario ID and parameter overrides.
 *
 * Returned object: { bodyRadius, orbits[], burns[], getState(M), equations(state) }
 *
 * @param {string} scenarioId - 'circular' | 'elliptical' | 'hohmann' | 'lunar-insertion'
 * @param {object} [p={}]     - Parameter overrides (mu, bodyRadius, periapsis, apoapsis, altitude)
 */
export function buildScenario(scenarioId, p = {}) {
  const mu  = p.mu         ?? MU.moon;
  const rB  = p.bodyRadius ?? BODY_RADIUS.moon;

  switch (scenarioId) {
    case 'circular': {
      const r  = (p.altitude ?? 100) + rB;
      const a  = r;
      const e  = 0;
      const T  = orbitalPeriod(a, mu);
      const vc = circularVelocity(r, mu);
      return {
        bodyRadius: rB,
        orbits: [{ a, e, color: '#58a6ff', dash: false, label: `${(r - rB).toFixed(0)} km orbit` }],
        burns: [],
        getState: (M) => {
          const s = orbitStateAtM(M, a, e, mu);
          return { ...s, a, e, T, altitude: s.r - rB, vc };
        },
        equations: (st) => [
          { label: 'Orbital radius',   tex: `r = ${st.r.toFixed(1)}\\text{ km}` },
          { label: 'Altitude',         tex: `h = ${st.altitude.toFixed(1)}\\text{ km}` },
          { label: 'Circular velocity',tex: `v_c = ${vc.toFixed(3)}\\text{ km/s}` },
          { label: 'Period',           tex: `T = ${(T / 60).toFixed(1)}\\text{ min}` },
        ],
      };
    }

    case 'elliptical': {
      const rp = (p.periapsis ?? 100) + rB;
      const ra = (p.apoapsis  ?? 500) + rB;
      const a  = (rp + ra) / 2;
      const e  = (ra - rp) / (ra + rp);
      const T  = orbitalPeriod(a, mu);
      const vp = Math.sqrt(mu * (2 / rp - 1 / a));
      const va = Math.sqrt(mu * (2 / ra - 1 / a));
      return {
        bodyRadius: rB,
        orbits: [{ a, e, color: '#f0883e', dash: false, label: `Elliptical orbit  e=${e.toFixed(3)}` }],
        burns: [],
        getState: (M) => {
          const s = orbitStateAtM(M, a, e, mu);
          return { ...s, a, e, T, altitude: s.r - rB, vp, va };
        },
        equations: (st) => [
          { label: 'Vis-viva velocity', tex: `v = ${st.v.toFixed(3)}\\text{ km/s}` },
          { label: 'Current altitude',  tex: `h = ${st.altitude.toFixed(1)}\\text{ km}` },
          { label: 'Eccentricity',      tex: `e = ${e.toFixed(4)}` },
          { label: 'Semi-major axis',   tex: `a = ${a.toFixed(1)}\\text{ km}` },
          { label: 'Period',            tex: `T = ${(T / 60).toFixed(1)}\\text{ min}` },
        ],
      };
    }

    case 'hohmann': {
      const r1  = (p.periapsis ?? 100) + rB;
      const r2  = (p.apoapsis  ?? 500) + rB;
      const at  = (r1 + r2) / 2;
      const et  = (r2 - r1) / (r2 + r1);
      const vc1 = circularVelocity(r1, mu);
      const vc2 = circularVelocity(r2, mu);
      const vt1 = Math.sqrt(mu * (2 / r1 - 1 / at));
      const vt2 = Math.sqrt(mu * (2 / r2 - 1 / at));
      const dv1 = vt1 - vc1;
      const dv2 = vc2 - vt2;
      const Tt  = orbitalPeriod(at, mu) / 2;
      return {
        bodyRadius: rB,
        orbits: [
          { a: r1, e: 0,  color: '#58a6ff', dash: false, label: `Departure  h=${(r1 - rB).toFixed(0)} km` },
          { a: r2, e: 0,  color: '#3fb950', dash: false, label: `Arrival  h=${(r2 - rB).toFixed(0)} km` },
          // Flown from periapsis (ν = 0) to apoapsis (ν = π): the +y half.
          { a: at, e: et, color: '#f0883e', dash: true,  label: 'Transfer ellipse', arc: 'upper' },
        ],
        burns: [
          { nu: 0,         orbitIndex: 2, label: 'Δv₁' },
          { nu: Math.PI,   orbitIndex: 2, label: 'Δv₂' },
        ],
        // M in [0, π]: on the transfer ellipse. M in (π, 2π): on the arrival
        // circle, continuing from the apoapsis at ν = π (on a circle ν = M).
        getState: (M) => {
          const Mmod = M % (2 * Math.PI);
          const onTransfer = Mmod <= Math.PI;
          const s = orbitStateAtM(
            Mmod,
            onTransfer ? at  : r2,
            onTransfer ? et  : 0,
            mu,
          );
          return { ...s, dv1, dv2, Tt, vc1, vc2, vt1, vt2, r1, r2, onTransfer };
        },
        equations: (st) => [
          { label: 'Departure Δv',  tex: `\\Delta v_1 = ${dv1.toFixed(4)}\\text{ km/s}` },
          { label: 'Arrival Δv',    tex: `\\Delta v_2 = ${dv2.toFixed(4)}\\text{ km/s}` },
          { label: 'Total Δv',      tex: `\\Delta v_{total} = ${(dv1 + dv2).toFixed(4)}\\text{ km/s}` },
          { label: 'Transfer time', tex: `t = ${(Tt / 60).toFixed(1)}\\text{ min}` },
          { label: 'Current speed', tex: `v = ${st.v.toFixed(3)}\\text{ km/s}` },
        ],
      };
    }

    case 'lunar-insertion': {
      const rLLO  = (p.periapsis ?? 100)  + rB;
      const rAppr = (p.apoapsis  ?? 5000) + rB;
      const at    = (rLLO + rAppr) / 2;
      const et    = (rAppr - rLLO) / (rAppr + rLLO);
      const vAppr  = Math.sqrt(mu * (2 / rAppr - 1 / at));
      const vLLO_t = Math.sqrt(mu * (2 / rLLO  - 1 / at));
      const vLLO_c = circularVelocity(rLLO, mu);
      const dv     = vLLO_c - vLLO_t;
      const Tllo   = orbitalPeriod(rLLO, mu);
      return {
        bodyRadius: rB,
        orbits: [
          { a: rLLO, e: 0,  color: '#58a6ff', dash: false, label: `LLO  h=${(rLLO - rB).toFixed(0)} km` },
          // Flown from apoapsis (ν = π) down to periapsis (ν = 2π): the −y half.
          { a: at,   e: et, color: '#f0883e', dash: true,  label: 'Approach ellipse', arc: 'lower' },
        ],
        burns: [
          // Insertion is a retrograde burn at the approach periapsis, where it meets LLO.
          { nu: 0, orbitIndex: 1, label: 'LOI burn' },
        ],
        // M in (π, 2π): approach ellipse, reaching periapsis at M = 2π.
        // M in [0, π]: low lunar orbit after the burn, starting at that periapsis.
        getState: (M) => {
          const Mmod = M % (2 * Math.PI);
          const onApproach = Mmod > Math.PI;
          const s = orbitStateAtM(
            Mmod,
            onApproach ? at  : rLLO,
            onApproach ? et  : 0,
            mu,
          );
          return { ...s, dv, vLLO_c, vLLO_t, vAppr, Tllo, onApproach, rLLO, rAppr };
        },
        equations: (st) => [
          { label: 'LOI retrograde Δv',          tex: `\\Delta v_{LOI} = ${Math.abs(dv).toFixed(4)}\\text{ km/s}` },
          { label: 'LLO circular velocity',      tex: `v_{LLO} = ${vLLO_c.toFixed(3)}\\text{ km/s}` },
          { label: 'Approach speed at insertion', tex: `v_t = ${vLLO_t.toFixed(3)}\\text{ km/s}` },
          { label: 'LLO period',                 tex: `T_{LLO} = ${(Tllo / 60).toFixed(1)}\\text{ min}` },
          { label: 'Current speed',              tex: `v = ${st.v.toFixed(3)}\\text{ km/s}` },
        ],
      };
    }

    default:
      return buildScenario('circular', p);
  }
}
