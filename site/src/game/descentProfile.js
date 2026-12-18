// Share of the descent altitude covered by the steady phase, and the share of
// the time it takes. The rest is terminal braking.
const STEADY_TIME = 0.85;
const STEADY_ALT = 0.85;

/**
 * How far down a powered descent has gone, 0 at the start and 1 on the ground,
 * for raw time 0..1 through the descent.
 *
 * The steady phase falls at a constant speed; the braking phase carries on from
 * where it left off and slows smoothly to a stop at touchdown (speed matches at
 * the join and is zero at the end). The lander only ever moves down, so it
 * descends once.
 */
function descentFraction (raw) {
  const t = Math.min(Math.max(raw, 0), 1);
  if (t < STEADY_TIME) return (t / STEADY_TIME) * STEADY_ALT;
  const u = (t - STEADY_TIME) / (1 - STEADY_TIME);
  return STEADY_ALT + (1 - STEADY_ALT) * (u + u * u - u * u * u);
}

module.exports = { descentFraction, STEADY_TIME, STEADY_ALT };
