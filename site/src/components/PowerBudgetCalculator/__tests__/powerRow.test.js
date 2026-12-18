import { describe, it, expect } from 'vitest';
import { parsePowerCell, parsePowerRow } from '../powerRow';

describe('parsePowerCell', () => {
  it('reads a single figure and uses it for standby', () => {
    expect(parsePowerCell('~8 kWe (lighting dominant, dental X-ray peak draw)')).toEqual({
      kind: 'figure', peak: 8, standby: 8, dedicated: false,
    });
  });

  it('reads peak and standby clauses', () => {
    expect(parsePowerCell('~20 kWe peak (cooking); ~8 kWe standby (refrigeration, lighting)')).toMatchObject({
      peak: 20, standby: 8,
    });
  });

  it('reads a range with an en dash or a hyphen', () => {
    expect(parsePowerCell('~5–10 kWe (lighting)')).toMatchObject({ peak: [5, 10], standby: [5, 10] });
    expect(parsePowerCell('200-500 kWe peak')).toMatchObject({ peak: [200, 500] });
  });

  it('ignores a startup clause and anything in parentheses', () => {
    expect(parsePowerCell('~2–5 kW steady-state once self-heating; startup ~10 kW for 20 min (supplied by [Starpower](./starpower))')).toMatchObject({
      peak: [2, 5], standby: [2, 5],
    });
    expect(parsePowerCell('~40 kWe (milling dominant; mixer and pump ~10 kWe)')).toMatchObject({ peak: 40 });
  });

  it('keeps link text and converts MW', () => {
    expect(parsePowerCell('~1.5 MW from [Starfusion](./starfusion)')).toMatchObject({ peak: 1500 });
  });

  it('reads tiers', () => {
    expect(parsePowerCell('T1: ~3 kWe · T2: ~8 kWe · N: ~35 kWe')).toEqual({
      kind: 'tiers',
      tiers: [{ label: 'T1', kw: 3 }, { label: 'T2', kw: 8 }, { label: 'N', kw: 35 }],
      dedicated: false,
    });
  });

  it('flags a dedicated supply', () => {
    expect(parsePowerCell('Dedicated 500 kWe (Phase 1) solar array at site')).toMatchObject({ peak: 500, dedicated: true });
  });

  it('reads None as no load', () => {
    expect(parsePowerCell('None (passive cargo; telemetry on battery)')).toEqual({ kind: 'none' });
  });

  it('calls wording it has no rule for unreadable', () => {
    expect(parsePowerCell('Base grid connection via collar utility feedthrough')).toEqual({ kind: 'unreadable' });
    expect(parsePowerCell('T1: three kilowatts · T2: eight')).toEqual({ kind: 'unreadable' });
    expect(parsePowerCell('startup ~10 kW only')).toEqual({ kind: 'unreadable' });
  });
});

describe('parsePowerRow', () => {
  it('finds the first power row in a markdown table', () => {
    const md = '| Property | Value |\n|---|---|\n| Mass | 5 t |\n| **Power requirement** | ~12 kWe peak; ~3 kWe standby |\n';
    expect(parsePowerRow(md)).toMatchObject({ label: 'Power requirement', peak: 12, standby: 3 });
  });

  it('reports a page with no power row as absent', () => {
    expect(parsePowerRow('| Mass | 5 t |\n')).toEqual({ kind: 'absent' });
  });
});
