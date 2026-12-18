/**
 * Mass-driver (Starcannon) model. Pure functions, SI units except where a name
 * says minutes, tonnes or kW.
 *
 * The track is modelled as constant acceleration from rest, as the module page
 * does: a = v²/2L, t = 2L/v. Real profiles peak above that average.
 */

/** Standard gravity (m/s²). */
export const G0 = 9.80665;

/** Ice failure stress the module page quotes at -150 C (Pa). */
export const ICE_FAILURE_PA = 25e6;

/** Block density (kg/m³): the page's block is 1 tonne in 1 m³. */
export const BLOCK_DENSITY = 1000;

/** Stress margin below which the calculator warns. */
export const MIN_MARGIN = 10;

const MINUTES_PER_DAY = 1440;
const DAYS_PER_YEAR = 365;

/** Constant acceleration over the track (m/s²). */
export function acceleration(v, trackM) {
  return (v * v) / (2 * trackM);
}

/** Time on the track (s). */
export function shotTime(v, trackM) {
  return (2 * trackM) / v;
}

/** Kinetic energy of the block at exit (J); mass in tonnes. */
export function energy(massT, v) {
  return 0.5 * massT * 1000 * v * v;
}

/** Minutes to recharge from an array of powerKw at the given efficiency (0 to 1]. */
export function chargeMinutes(energyJ, powerKw, eff = 1) {
  return energyJ / (powerKw * 1000 * eff) / 60;
}

/** Whole shots in a day, each taking its charge time plus its time on the track. */
export function shotsPerDay(chargeMin, shotSec) {
  return Math.floor(MINUTES_PER_DAY / (chargeMin + shotSec / 60));
}

/** Compressive stress at the bottom of the block (Pa): density × acceleration × height. */
export function blockStress(rho, a, heightM) {
  return rho * a * heightM;
}

/**
 * Everything the calculator shows for one set of inputs.
 *
 * @returns {{ accel: number, accelG: number, shotSec: number, energyJ: number,
 *             chargeMin: number, shotsDay: number, waterDayT: number, waterYearT: number,
 *             stressPa: number, margin: number, warnings: string[] }}
 */
export function massDriver({ exitVelocity, trackM, blockMassT, powerKw, efficiencyPct, blockHeightM }) {
  const accel = acceleration(exitVelocity, trackM);
  const shotSec = shotTime(exitVelocity, trackM);
  const energyJ = energy(blockMassT, exitVelocity);
  const chargeMin = chargeMinutes(energyJ, powerKw, efficiencyPct / 100);
  const shotsDay = shotsPerDay(chargeMin, shotSec);
  const waterDayT = shotsDay * blockMassT;
  const stressPa = blockStress(BLOCK_DENSITY, accel, blockHeightM);
  const margin = ICE_FAILURE_PA / stressPa;

  const warnings = [];
  if (margin < MIN_MARGIN) {
    warnings.push(
      `Block stress is only ${margin.toFixed(1)}x below ice failure (${(ICE_FAILURE_PA / 1e6).toFixed(0)} MPa); keep the margin above ${MIN_MARGIN}x.`,
    );
  }
  if (shotsDay === 0) {
    warnings.push('Recharge takes longer than a day, so no shot completes in 24 hours.');
  }

  return {
    accel, accelG: accel / G0, shotSec, energyJ, chargeMin, shotsDay,
    waterDayT, waterYearT: waterDayT * DAYS_PER_YEAR, stressPa, margin, warnings,
  };
}
