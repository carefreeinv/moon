import { describe, it, expect } from 'vitest';
import { craftBoxes, frameBox, polygonsBox } from '../frameBox';

const box = (min, max) => ({ min, max });
const hull = box([-450, -450, -1800], [450, 450, 0]);
const plate = box([-1800, -1800, -100], [1800, 1800, 0]);

describe('frameBox', () => {
  it('leaves out a ground plate much wider than the craft', () => {
    expect(craftBoxes([hull, plate])).toEqual([hull]);
    const f = frameBox([hull, plate]);
    expect(f.maxDim).toBe(1800);
    expect(f.centre).toEqual([0, 0, -900]);
  });
  it('keeps a deck that fits inside the craft', () => {
    const deck = box([-400, -400, -10], [400, 400, 0]);
    expect(craftBoxes([hull, deck])).toHaveLength(2);
  });
  it('keeps everything when nothing is solid', () => {
    expect(craftBoxes([plate])).toEqual([plate]);
  });
  it('boxes polygons', () => {
    const b = polygonsBox([{ vertices: [[0, 1, 2], [3, -4, 5]] }]);
    expect(b).toEqual({ min: [0, -4, 2], max: [3, 1, 5] });
  });
});
