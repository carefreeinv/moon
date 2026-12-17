import { describe, it, expect } from 'vitest';
import { resolve, moduleLoad, totals, unitsNeeded, balance } from '../power';
import { MODULES } from '../modules';

const modules = [
  { slug: 'a', peakKw: 20, standbyKw: 8 },
  { slug: 'r', peakKw: [200, 500], standbyKw: [100, 300] },
  { slug: 'm', tiers: [{ label: 'T1', kw: 3 }, { label: 'T2', kw: 8 }, { label: 'T3', kw: 20 }] },
  { slug: 'd', peakKw: 500, standbyKw: 500, dedicated: true },
];
const t = (selection, opts) => totals(selection, { modules, ...opts });

describe('resolve and moduleLoad', () => {
  it('reads a range at its low end, midpoint or high end', () => {
    expect(resolve([200, 500], 'low')).toBe(200);
    expect(resolve([200, 500], 'mid')).toBe(350);
    expect(resolve([200, 500], 'high')).toBe(500);
    expect(resolve(8, 'high')).toBe(8);
  });

  it('uses the chosen tier, or the middle one', () => {
    expect(moduleLoad(modules[2], { tier: 'T3' })).toEqual({ peakKw: 20, standbyKw: 20 });
    expect(moduleLoad(modules[2])).toEqual({ peakKw: 8, standbyKw: 8 });
  });
});

describe('totals', () => {
  it('adds peak and standby separately, scaled by count', () => {
    const r = t([{ slug: 'a', count: 2 }]);
    expect(r.peakKw).toBe(40);
    expect(r.standbyKw).toBe(16);
  });

  it('gives the band from every range at its low and high end', () => {
    const r = t([{ slug: 'r' }, { slug: 'a' }]);
    expect(r.peakKw).toBe(370);
    expect(r.peakRange).toEqual([220, 520]);
    expect(r.standbyRange).toEqual([108, 308]);
    expect(t([{ slug: 'r' }], { mode: 'high' }).peakKw).toBe(500);
  });

  it('applies tiers', () => {
    expect(t([{ slug: 'm', tier: 'T1' }, { slug: 'm', tier: 'T3' }]).peakKw).toBe(23);
  });

  it('keeps dedicated-array loads out unless included', () => {
    const sel = [{ slug: 'a' }, { slug: 'd' }];
    expect(t(sel)).toMatchObject({ peakKw: 20, standbyKw: 8, separateKw: 500 });
    expect(t(sel, { includeDedicated: true })).toMatchObject({ peakKw: 520, standbyKw: 508, separateKw: 0 });
  });

  it('is zero for an empty selection and rejects an unknown module', () => {
    expect(t([]).peakKw).toBe(0);
    expect(() => t([{ slug: 'zzz' }])).toThrow(/Unknown module: zzz/);
  });

  it('works on the real data', () => {
    const r = totals([{ slug: 'starcafe' }, { slug: 'starox' }], { modules: MODULES });
    expect(r.peakKw).toBe(170);
    expect(r.standbyKw).toBe(158);
  });
});

describe('unitsNeeded and balance', () => {
  it('rounds the margined peak up to whole units', () => {
    expect(unitsNeeded(1000, 350, 20)).toEqual({ requiredKw: 1200, units: 4 });
    expect(unitsNeeded(1050, 350, 0).units).toBe(3);
    expect(unitsNeeded(1051, 350, 0).units).toBe(4);
    expect(unitsNeeded(0, 350, 20).units).toBe(0);
  });

  it('reports surplus and shortfall', () => {
    expect(balance(1000, 4, 350, 20)).toEqual({ requiredKw: 1200, capacityKw: 1400, surplusKw: 200 });
    expect(balance(1000, 3, 350, 20).surplusKw).toBe(-150);
  });
});
