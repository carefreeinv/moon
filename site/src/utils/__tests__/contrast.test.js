import { describe, it, expect } from 'vitest';
import { contrastRatio, parseColor, composite } from '../contrast';

describe('contrast helper', () => {
  it('black on white is 21:1', () => {
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 5);
  });

  it('is symmetric and 1:1 for identical colours', () => {
    expect(contrastRatio('#336699', '#336699')).toBeCloseTo(1, 5);
    expect(contrastRatio('#123456', '#fedcba')).toBeCloseTo(contrastRatio('#fedcba', '#123456'), 10);
  });

  it('the brand cyan on white is about 2:1 (the reason light mode needs a darker blue)', () => {
    expect(contrastRatio('#4fc3f7', '#ffffff')).toBeCloseTo(2.0, 1);
  });

  it('parses hex and rgb forms', () => {
    expect(parseColor('#0af')).toEqual({ r: 0, g: 170, b: 255, a: 1 });
    expect(parseColor('rgb(1, 2, 3)')).toEqual({ r: 1, g: 2, b: 3, a: 1 });
    expect(parseColor('rgba(255, 255, 255, 0.5)').a).toBe(0.5);
    expect(() => parseColor('teal')).toThrow();
  });

  it('lays a translucent colour over a background before comparing', () => {
    expect(composite('rgba(255, 255, 255, 0.5)', '#000000')).toEqual({ r: 128, g: 128, b: 128, a: 1 });
    expect(contrastRatio('rgba(255, 255, 255, 0.5)', '#000000')).toBeLessThan(contrastRatio('#fff', '#000'));
  });
});
