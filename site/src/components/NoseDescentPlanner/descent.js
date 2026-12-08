/**
 * Descent planning model for the detachable nose. Pure functions, SI units
 * except where a name says km or t.
 *
 * Velocity model (a planning envelope, not guidance):
 *   - The descent passes four gates: release → retro complete → flip complete →
 *     terminal gate → touchdown.
 *   - Between gates the vehicle gains speed from lunar gravity over the altitude
 *     it loses (energy: v² + 2·g·Δh), then that phase's Δv is applied at the
 *     gate. Burning at the gate is the most efficient case, so the gravity loss
 *     shown is a lower bound.
 *   - A phase whose Δv exceeds the speed it has to remove stops the vehicle above
 *     the next gate. That is reported as a warning, not hidden.
 *
 * Mass model: ideal rocket equation, Δv = Isp·g₀·ln(m₀/m_f), fixed Isp, vacuum.
 */

/** Standard gravity (m/s²), used by the rocket equation's Isp. */
export const G0 = 9.80665;

/** Lunar surface gravity (m/s²), NASA Moon fact sheet. */
export const G_MOON = 1.62;

/** Touchdown speed above which the profile is flagged as a hard landing (m/s). */
export const SOFT_TOUCHDOWN = 3;

/** Highest altitude of the terminal gate (km); it also stays below hover. */
const TERMINAL_GATE_KM = 0.08;

/**
 * Altitudes actually used for the gates. Each gate must sit below the one
 * before it; requested values that break that order are lowered, and the
 * result says which ones were.
 *
 * @returns {{ approach: number, transition: number, hover: number, terminal: number,
 *             adjusted: { transition: boolean, hover: boolean } }}
 */
export function gateAltitudes({ approachAltitudeKm, transitionAltitudeKm, hoverAltitudeKm }) {
  const transition = Math.max(0.2, Math.min(transitionAltitudeKm, approachAltitudeKm - 0.2));
  const hover = Math.max(0.05, Math.min(hoverAltitudeKm, transition - 0.05));
  const terminal = Math.min(TERMINAL_GATE_KM, hover / 2);
  return {
    approach: approachAltitudeKm,
    transition,
    hover,
    terminal,
    adjusted: {
      transition: transition !== transitionAltitudeKm,
      hover: hover !== hoverAltitudeKm,
    },
  };
}

/**
 * Speed at each gate.
 *
 * @returns {{ points: {label: string, alt: number, vel: number}[],
 *             touchdownSpeed: number, gravityLoss: number, minimumDv: number,
 *             warnings: string[] }}
 */
export function velocityProfile({ gates, initialVelocity, dvRetro, dvFlip, dvTerminal, dvLateral }) {
  const legs = [
    { label: 'Retro complete', alt: gates.transition, dv: dvRetro, phase: 'Nose-first retro' },
    { label: 'Flip complete', alt: gates.hover, dv: dvFlip, phase: 'Flip and settle' },
    { label: 'Terminal brake', alt: gates.terminal, dv: dvTerminal, phase: 'Terminal braking' },
    { label: 'Touchdown', alt: 0, dv: dvLateral, phase: 'Lateral trim' },
  ];

  const points = [{ label: 'Release', alt: gates.approach, vel: initialVelocity }];
  const warnings = [];
  let v = initialVelocity;
  let alt = gates.approach;
  let gravityLoss = 0;
  let stopped = false;

  for (const leg of legs) {
    const arrival = Math.sqrt(v * v + 2 * G_MOON * (alt - leg.alt) * 1000);
    gravityLoss += arrival - v;
    const after = arrival - leg.dv;
    if (after < 0 && !stopped) {
      warnings.push(
        `${leg.phase}: ${Math.round(leg.dv)} m/s is ${Math.round(-after)} m/s more than ` +
          'the speed left to remove, so the vehicle stops above this gate.',
      );
      stopped = true;
    }
    v = Math.max(0, after);
    alt = leg.alt;
    points.push({ label: leg.label, alt: leg.alt, vel: v });
  }

  const touchdownSpeed = v;
  if (!stopped && touchdownSpeed > SOFT_TOUCHDOWN) {
    warnings.push(
      `Touchdown at ${touchdownSpeed.toFixed(1)} m/s, above the ${SOFT_TOUCHDOWN} m/s ` +
        'soft-landing limit: add delta-v to a braking phase.',
    );
  }

  const minimumDv = Math.sqrt(
    initialVelocity * initialVelocity + 2 * G_MOON * gates.approach * 1000,
  );

  return { points, touchdownSpeed, gravityLoss, minimumDv, warnings };
}

/**
 * Propellant and mass at each phase, burning the phases in order with the
 * reserve carried to the end.
 *
 * @param {{ dryMassKg: number, ispSec: number, reservePct: number,
 *           phases: {key: string, label: string, dv: number}[] }} input
 */
export function phaseMasses({ dryMassKg, ispSec, reservePct, phases }) {
  const ve = ispSec * G0;
  const dvNominal = phases.reduce((sum, p) => sum + p.dv, 0);
  const dvReserve = dvNominal * (reservePct / 100);
  const all = [...phases, { key: 'reserve', label: 'Operational reserve', dv: dvReserve }];

  let startMass = dryMassKg * Math.exp((dvNominal + dvReserve) / ve);
  const wetMassKg = startMass;
  const rows = all.map((phase) => {
    const endMass = startMass / Math.exp(phase.dv / ve);
    const row = { ...phase, startMass, endMass, propBurn: startMass - endMass };
    startMass = endMass;
    return row;
  });

  return {
    rows,
    dryMassKg,
    wetMassKg,
    propMassKg: wetMassKg - dryMassKg,
    massRatio: wetMassKg / dryMassKg,
    dvNominal,
    dvReserve,
    dvTotal: dvNominal + dvReserve,
  };
}
