/**
 * Spin-gravity model for a rotating arm or gondola. Pure functions, SI units
 * except where a name says rpm, g or deg.
 *
 * Geometry: the floor is at radius r from the rotation axis and the rotation is
 * in the horizontal plane, so the centripetal acceleration ω²r points along the
 * arm (outward, into the floor) and lunar gravity points down, at right angles
 * to it. The two are added as vectors.
 */

/** Standard gravity (m/s²), the meaning of "1 g". */
export const G0 = 9.80665;

/** Lunar surface gravity (m/s²), NASA Moon fact sheet. */
export const G_MOON = 1.62;

/** Mars surface gravity as a fraction of 1 g. */
export const MARS_G = 0.38;

/** Rule-of-thumb rotation-rate range for comfortable adaptation (rpm). A guideline, not a standard. */
export const COMFORT_RPM = { min: 2, max: 4 };

/** Rotation rate in rad/s. */
export const omega = (rpm) => (rpm * 2 * Math.PI) / 60;

/** Centripetal acceleration ω²r at radius r (m) and rate rpm, in m/s². */
export function centripetal(r, rpm) {
  return omega(rpm) ** 2 * r;
}

/** Coriolis acceleration 2ωv (m/s²) for a movement of speed v (m/s) perpendicular to the axis. */
export function coriolis(rpm, v) {
  return 2 * omega(rpm) * v;
}

/**
 * Vector sum of the centripetal acceleration (along the arm) and local gravity
 * (perpendicular to it).
 *
 * @returns {{ total: number, tiltFromFloorNormalDeg: number, tiltFromVerticalDeg: number }}
 *   tiltFromFloorNormalDeg: angle between the felt "down" and the outward floor normal.
 *   tiltFromVerticalDeg: angle between the felt "down" and true vertical, which is
 *   also how far a freely hanging gondola swings out.
 */
export function resultant(centripetalAcc, gLocal) {
  const toDeg = 180 / Math.PI;
  return {
    total: Math.hypot(centripetalAcc, gLocal),
    tiltFromFloorNormalDeg: Math.atan2(gLocal, centripetalAcc) * toDeg,
    tiltFromVerticalDeg: Math.atan2(centripetalAcc, gLocal) * toDeg,
  };
}

/**
 * Head-to-foot difference in centripetal acceleration for a person standing
 * with feet at radius r and head `height` metres nearer the axis.
 *
 * @returns {{ delta: number, percent: number }} delta in m/s², percent of the foot value
 */
export function gradient(r, rpm, height) {
  const feet = centripetal(r, rpm);
  const head = centripetal(Math.max(r - height, 0), rpm);
  return { delta: feet - head, percent: feet === 0 ? 0 : ((feet - head) / feet) * 100 };
}

/**
 * Rotation rate (rpm) at which the resultant (vector sum with local gravity)
 * equals targetG × g₀ at radius r. Zero when local gravity alone already
 * reaches the target.
 */
export function rpmForG(r, targetG, gLocal = G_MOON) {
  const target = targetG * G0;
  if (target <= gLocal) return 0;
  const a = Math.sqrt(target ** 2 - gLocal ** 2);
  return (Math.sqrt(a / r) * 60) / (2 * Math.PI);
}

/** Where a rate sits against the 2–4 rpm rule of thumb. */
export function comfortNote(rpm) {
  if (rpm > COMFORT_RPM.max) return 'above';
  if (rpm < COMFORT_RPM.min) return 'below';
  return 'within';
}

/** Everything the calculator shows for one set of inputs. */
export function spinModel({ radiusM, rpm, gLocal, headSpeed, heightM }) {
  const a = centripetal(radiusM, rpm);
  const res = resultant(a, gLocal);
  const grad = gradient(radiusM, rpm, heightM);
  return {
    omega: omega(rpm),
    centripetal: a,
    centripetalG: a / G0,
    resultant: res,
    resultantG: res.total / G0,
    coriolis: coriolis(rpm, headSpeed),
    gradient: grad,
    rpmFor1g: rpmForG(radiusM, 1, gLocal),
    rpmForMars: rpmForG(radiusM, MARS_G, gLocal),
    comfort: comfortNote(rpm),
  };
}
