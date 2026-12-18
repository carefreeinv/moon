import { describe, it, expect } from 'vitest';
import {
  acceleration, shotTime, energy, chargeMinutes, shotsPerDay, blockStress, massDriver, G0, ICE_FAILURE_PA,
} from '../driver';

const defaults = {
  exitVelocity: 1750, trackM: 2000, blockMassT: 1, powerKw: 500, efficiencyPct: 100, blockHeightM: 1,
};

describe('mass driver formulas', () => {
  it('acceleration and shot time match the page profile', () => {
    expect(acceleration(1750, 2000)).toBeCloseTo(765.6, 1);
    expect(acceleration(1750, 2000) / G0).toBeCloseTo(78, 0);
    expect(shotTime(1750, 2000)).toBeCloseTo(2.29, 2);
  });

  it('energy is half m v squared', () => {
    expect(energy(1, 1750) / 1e9).toBeCloseTo(1.53, 2);
  });

  it('charge time scales inversely with power and efficiency', () => {
    const e = energy(1, 1750);
    expect(chargeMinutes(e, 500)).toBeCloseTo(51, 0);
    expect(chargeMinutes(e, 250)).toBeCloseTo(2 * chargeMinutes(e, 500), 9);
    expect(chargeMinutes(e, 500, 0.5)).toBeCloseTo(2 * chargeMinutes(e, 500), 9);
  });

  it('counts whole shots per day', () => {
    expect(shotsPerDay(51, 2.3)).toBe(28);
    expect(shotsPerDay(2000, 2.3)).toBe(0);
  });

  it('stress is rho a h', () => {
    expect(blockStress(1000, 765, 1)).toBe(765000);
  });
});

describe('page Throughput table at defaults', () => {
  const r = massDriver(defaults);
  it('reproduces charge, shots and water', () => {
    expect(r.chargeMin).toBeCloseTo(51, 0);
    expect(r.shotsDay).toBe(28);
    expect(r.waterDayT).toBe(28);
    expect(Math.abs(r.waterYearT - 10000) / 10000).toBeLessThan(0.03);
  });
  it('stress margin is well above the warning threshold', () => {
    expect(r.margin).toBeCloseTo(ICE_FAILURE_PA / r.stressPa, 9);
    expect(r.margin).toBeGreaterThan(10);
    expect(r.warnings).toEqual([]);
  });
  it('a short track drops the margin below 10x and warns', () => {
    const w = massDriver({ ...defaults, trackM: 500 });
    expect(w.margin).toBeLessThan(10);
    expect(w.warnings[0]).toMatch(/below ice failure/);
  });
  it('the page 5 km scaling note gives about 31 g', () => {
    expect(massDriver({ ...defaults, trackM: 5000 }).accelG).toBeCloseTo(31, 0);
  });
});
