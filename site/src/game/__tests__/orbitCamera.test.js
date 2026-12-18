import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { orbitCamera, START_LOOK } = require('../orbitCamera');

const VFOV = 70; // degrees, as in game.js
const deg = (r) => (r * 180) / Math.PI;

/** Elevation of a world point as seen from the camera, relative to its aim, in degrees. */
function offAxis (cam, p) {
  const aim = [cam.tx - cam.cx, cam.ty - cam.cy, cam.tz - cam.cz];
  const to = [p[0] - cam.cx, p[1] - cam.cy, p[2] - cam.cz];
  const el = (v) => Math.atan2(v[1], Math.hypot(v[0], v[2]));
  return deg(el(to) - el(aim));
}

describe('orbitCamera', () => {
  const cam = orbitCamera(0, 0, 0, START_LOOK, {});

  it('opens low, on the ground behind the character, looking up', () => {
    expect(cam.cy).toBeLessThan(0.5);
    expect(cam.cz).toBeLessThan(0); // behind a character facing +Z
    const upward = deg(Math.atan2(cam.ty - cam.cy, Math.hypot(cam.tx - cam.cx, cam.tz - cam.cz)));
    expect(upward).toBeGreaterThan(20);
  });

  it('has the landing module in frame at the top of its descent, and the character at the bottom', () => {
    // Starhome starts 120 m up, 100 m ahead and 20 m right of the spawn (game.js)
    const half = VFOV / 2;
    expect(offAxis(cam, [20, 120, 100])).toBeLessThan(half);
    expect(offAxis(cam, [20, 120, 100])).toBeGreaterThan(-half);
    expect(offAxis(cam, [20, 20, 100])).toBeGreaterThan(-half); // and still lower down
    expect(offAxis(cam, [0, 0, 0])).toBeGreaterThan(-half);     // the character's feet
  });

  it('keeps the old view for a camera that looks down', () => {
    const down = orbitCamera(0, 0, 0, { yaw: Math.PI, pitch: -0.18 }, {});
    expect(down.ty).toBeCloseTo(1.6);
    expect(down.cy).toBeGreaterThan(2);
  });

  it('never puts the camera under the ground', () => {
    const low = orbitCamera(0, 5, 0, { yaw: 0, pitch: 0.72 }, {});
    expect(low.cy).toBeGreaterThanOrEqual(5.3);
  });
});
