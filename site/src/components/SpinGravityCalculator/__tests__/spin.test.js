import { describe, it, expect } from 'vitest';
import {
  G0, G_MOON, omega, centripetal, coriolis, resultant, gradient, rpmForG, comfortNote, spinModel,
} from '../spin';

describe('page figures at 47 m and 4 RPM', () => {
  it('omega is 0.419 rad/s', () => {
    expect(omega(4)).toBeCloseTo(0.419, 3);
  });
  it('centripetal acceleration is 8.25 m/s2', () => {
    expect(centripetal(47, 4)).toBeCloseTo(8.25, 2);
  });
  it('Coriolis for 1 m/s is 0.84 m/s2', () => {
    expect(coriolis(4, 1)).toBeCloseTo(0.84, 2);
  });
});

describe('independent hand-computed cases', () => {
  it('60 rpm is 2*pi rad/s, so r = 1 gives 4*pi^2 m/s2', () => {
    expect(omega(60)).toBeCloseTo(2 * Math.PI, 10);
    expect(centripetal(1, 60)).toBeCloseTo(4 * Math.PI ** 2, 8);
  });
  it('resultant of a 3-4-5 triangle is 5 with a 36.87 degree tilt', () => {
    const r = resultant(4, 3);
    expect(r.total).toBeCloseTo(5, 10);
    expect(r.tiltFromFloorNormalDeg).toBeCloseTo(36.8699, 3);
    expect(r.tiltFromVerticalDeg).toBeCloseTo(53.1301, 3);
  });
  it('lunar gravity adds as a vector: 8.25 and 1.62 give about 8.40 m/s2 (0.86 g), not 9.87', () => {
    const r = resultant(centripetal(47, 4), G_MOON);
    expect(r.total).toBeCloseTo(8.40, 2);
    expect(r.total / G0).toBeCloseTo(0.857, 3);
    expect(r.tiltFromFloorNormalDeg).toBeCloseTo(11.1, 1);
    expect(r.tiltFromVerticalDeg).toBeCloseTo(78.9, 1);
  });
  it('head-to-foot gradient is omega^2 times height', () => {
    const g = gradient(47, 4, 1.8);
    expect(g.delta).toBeCloseTo(0.4189 ** 2 * 1.8, 2);
    expect(g.percent).toBeCloseTo((1.8 / 47) * 100, 6);
  });
  it('gradient clamps the head at the axis', () => {
    expect(gradient(1, 4, 5).percent).toBeCloseTo(100, 8);
  });
  it('rpmForG: the resultant at the returned rate equals the target', () => {
    for (const target of [0.38, 1]) {
      const rpm = rpmForG(47, target);
      expect(resultant(centripetal(47, rpm), G_MOON).total).toBeCloseTo(target * G0, 8);
    }
  });
  it('rpmForG at 47 m: 4.33 rpm for 1 g, 2.55 rpm for 0.38 g', () => {
    expect(rpmForG(47, 1)).toBeCloseTo(4.33, 2);
    expect(rpmForG(47, 0.38)).toBeCloseTo(2.55, 2);
  });
  it('rpmForG is 0 when local gravity already meets the target', () => {
    expect(rpmForG(47, 0.1)).toBe(0);
  });
  it('with zero local gravity it reduces to sqrt(g/r)', () => {
    expect(rpmForG(10, 1, 0)).toBeCloseTo((Math.sqrt(G0 / 10) * 60) / (2 * Math.PI), 8);
  });
});

describe('comfortNote', () => {
  it('classifies against 2-4 rpm', () => {
    expect(comfortNote(1)).toBe('below');
    expect(comfortNote(2)).toBe('within');
    expect(comfortNote(4)).toBe('within');
    expect(comfortNote(4.5)).toBe('above');
  });
});

describe('spinModel', () => {
  it('assembles the defaults', () => {
    const m = spinModel({ radiusM: 47, rpm: 4, gLocal: G_MOON, headSpeed: 1, heightM: 1.8 });
    expect(m.centripetal).toBeCloseTo(8.25, 2);
    expect(m.coriolis).toBeCloseTo(0.84, 2);
    expect(m.comfort).toBe('within');
  });
});
