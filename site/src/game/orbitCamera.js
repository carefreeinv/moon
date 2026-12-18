// Third-person camera that orbits the character's head. Pure, so the default
// view can be tested without a browser.

const CAM_DIST = 4.5;          // metres behind the character
const CAM_HEIGHT = 1.6;        // character head height (the orbit centre)
const CAM_EXTRA = 0.4;         // metres added to the orbit height
const CAM_GROUND_CLEARANCE = 0.3;
// Raising the view as the camera drops: a low camera looks up, not just across
// at the character, so what is in the sky stays in frame.
const LOOK_UP_PER_RADIAN = 1.4; // metres of aim above the head, per radian of positive pitch

// Where the game opens: yaw π faces +Z (the landing site); the camera is low,
// on the ground behind the character, and tilted up so the module that lands
// there is in view as it comes down.
const START_LOOK = { yaw: Math.PI, pitch: 0.6 };

/**
 * Camera position and aim for a character at (x, y, z). Writes into `out`
 * ({ cx, cy, cz, tx, ty, tz }) so the per-frame call allocates nothing.
 */
function orbitCamera (x, y, z, look, out) {
  const cosP = Math.cos(look.pitch);
  const camY = y + CAM_HEIGHT + CAM_DIST * Math.sin(-look.pitch) + CAM_EXTRA;
  out.cx = x + CAM_DIST * Math.sin(look.yaw) * cosP;
  out.cy = Math.max(camY, y + CAM_GROUND_CLEARANCE);
  out.cz = z + CAM_DIST * Math.cos(look.yaw) * cosP;
  out.tx = x;
  out.ty = y + CAM_HEIGHT + LOOK_UP_PER_RADIAN * Math.max(0, look.pitch);
  out.tz = z;
  return out;
}

module.exports = { orbitCamera, START_LOOK, CAM_DIST, CAM_HEIGHT };
