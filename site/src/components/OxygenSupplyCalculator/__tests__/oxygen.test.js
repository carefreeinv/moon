import { describe, it, expect } from 'vitest';
import {
  o2PerDay, unitsNeeded, waterAndHydrogen, powerKw, bufferKg,
  WATER_PER_O2, H2_PER_O2, STAROX_KG_PER_DAY, STAROX_RATED_KW,
} from '../oxygen';

describe('o2PerDay', () => {
  it('uses 0.9 kg per person per day and 0.55 kg per EVA', () => {
    const d = o2PerDay({ crew: 8, evasPerWeek: 4 });
    expect(d.breathing).toBeCloseTo(7.2, 6);
    expect(d.eva).toBeCloseTo(2.2 / 7, 6);
    expect(d.total).toBeCloseTo(7.2 + 2.2 / 7, 6);
  });

  it('is zero with no crew', () => {
    expect(o2PerDay({ crew: 0, evasPerWeek: 0 }).total).toBe(0);
  });
});

describe('unitsNeeded', () => {
  it('needs one unit below 60 kg/day and exactly 60 kg/day', () => {
    expect(unitsNeeded(7, 60)).toBe(1);
    expect(unitsNeeded(60, 60)).toBe(1);
  });

  it('needs a second unit just above 60 kg/day', () => {
    expect(unitsNeeded(60.5, 60)).toBe(2);
  });

  it('needs none with no demand', () => {
    expect(unitsNeeded(0, 60)).toBe(0);
  });
});

describe('waterAndHydrogen', () => {
  it('gives 1.125 kg water and 0.126 kg hydrogen per kg O2', () => {
    const r = waterAndHydrogen(1);
    expect(r.water).toBeCloseTo(1.126, 2);
    expect(r.hydrogen).toBeCloseTo(0.126, 3);
  });

  it('keeps the O2:H2 mass ratio near the page 7.9:1', () => {
    expect(1 / H2_PER_O2).toBeCloseTo(7.94, 2);
  });

  it('conserves mass: water in equals O2 plus H2 out', () => {
    expect(WATER_PER_O2).toBeCloseTo(1 + H2_PER_O2, 3);
  });
});

describe('powerKw', () => {
  it('equals the rated 20 kWe at 60 kg/day', () => {
    expect(powerKw(STAROX_KG_PER_DAY)).toBe(STAROX_RATED_KW);
  });

  it('scales linearly', () => {
    expect(powerKw(30)).toBeCloseTo(10, 6);
    expect(powerKw(0)).toBe(0);
  });
});

describe('bufferKg', () => {
  it('is days times demand', () => {
    expect(bufferKg(30, 7)).toBe(210);
  });
});
