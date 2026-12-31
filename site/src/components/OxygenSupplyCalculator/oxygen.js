/**
 * Oxygen-supply model for Starox. Pure functions, SI units (kg, kW, days).
 *
 * Figures from the Starox page: breathing air 0.9 kg O2 per person per day,
 * 0.55 kg O2 per EVA suit recharge, up to 60 kg O2/day per unit at a rated
 * 20 kWe, and a buffer of 30 days of base supply. The EVA rate is an editable
 * assumption. The water and hydrogen figures are textbook stoichiometry,
 * 2 H2O -> 2 H2 + O2.
 */

/** Metabolic oxygen (kg O2 per person per day), Starox page; airlock losses are extra. */
export const O2_PER_PERSON_DAY = 0.9;

/** O2 used to recharge one EVA suit (kg), Starox page; airlock purging is extra. */
export const O2_PER_EVA = 0.55;

/** O2 output of one Starox at full rate (kg/day): ~2.5 kg/h on the page. */
export const STAROX_KG_PER_DAY = 60;

/** Electrical power of one Starox at full rate (kW), Starox page. */
export const STAROX_RATED_KW = 20;

/** Molar masses (g/mol). */
const M_H2 = 2.016;
const M_O2 = 31.998;
const M_H2O = 18.015;

/** Water consumed per kg of O2 (kg): 2 H2O per O2. */
export const WATER_PER_O2 = (2 * M_H2O) / M_O2;

/** Hydrogen produced per kg of O2 (kg): 2 H2 per O2. */
export const H2_PER_O2 = (2 * M_H2) / M_O2;

/**
 * Oxygen demand of the crew and their EVAs.
 * `evasPerWeek` counts suit recharges for the whole crew, not per person.
 *
 * @returns {{ breathing: number, eva: number, total: number }} kg O2 per day
 */
export function o2PerDay({ crew, evasPerWeek }) {
  const breathing = crew * O2_PER_PERSON_DAY;
  const eva = (evasPerWeek * O2_PER_EVA) / 7;
  return { breathing, eva, total: breathing + eva };
}

/** Units needed to meet a demand: demand / capacity, rounded up (0 for no demand). */
export function unitsNeeded(demand, perUnit = STAROX_KG_PER_DAY) {
  return Math.max(0, Math.ceil(demand / perUnit - 1e-9));
}

/** Water consumed and hydrogen produced (kg) for a mass of oxygen (kg). */
export function waterAndHydrogen(o2Kg) {
  return { water: o2Kg * WATER_PER_O2, hydrogen: o2Kg * H2_PER_O2 };
}

/**
 * Electrical power (kW) at an O2 rate, scaled linearly from the rated point.
 * This is the page's own ratio, not an independent electrolyser model.
 */
export function powerKw(o2KgPerDay, ratedKw = STAROX_RATED_KW, ratedKgPerDay = STAROX_KG_PER_DAY) {
  return (o2KgPerDay / ratedKgPerDay) * ratedKw;
}

/** Mass of oxygen (kg) held to cover `days` of a daily demand. */
export function bufferKg(days, demand) {
  return days * demand;
}
