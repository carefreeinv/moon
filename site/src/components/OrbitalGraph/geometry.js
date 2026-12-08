/**
 * Perifocal-frame (km) → canvas (px) geometry for the orbit diagram.
 *
 * The perifocal frame puts the central body at the origin and periapsis on +x;
 * see mechanics.js. The canvas has y pointing down, so every angle flips sign.
 */

/** Perifocal km → canvas px, with the focus (central body) at (cx, cy). */
export function km2px(x, y, scale, cx, cy) {
  return [cx + x * scale, cy - y * scale];
}

/**
 * Centre of orbit (a, e) in the perifocal frame. Periapsis is at +a(1 − e), so
 * the centre sits a·e on the far side of the focus.
 */
export function ellipseCentre(a, e) {
  return { x: -a * e, y: 0 };
}

/**
 * Canvas start/end angles for ctx.ellipse() to stroke an orbit, or the half of
 * it a spacecraft flies.
 *
 * The ellipse parameter is the eccentric anomaly E, and E runs 0..π over the +y
 * half. Canvas y is flipped, so that half is canvas angles π..2π.
 *
 * @param {'upper'|'lower'|undefined} arc - 'upper' = +y half, 'lower' = −y half
 * @returns {[number, number]}
 */
export function arcAngles(arc) {
  if (arc === 'upper') return [Math.PI, 2 * Math.PI];
  if (arc === 'lower') return [0, Math.PI];
  return [0, 2 * Math.PI];
}

/** Periapsis and apoapsis tick positions (perifocal x, km) for orbit (rp, ra). */
export function apsides(rp, ra) {
  return [
    { x: rp, label: 'Pe' },
    { x: -ra, label: 'Ap' },
  ];
}

/**
 * Canvas rotation for a marker drawn pointing up (towards −y on the canvas) so
 * that it points along velAngle (anticlockwise from +x in the perifocal frame).
 */
export function headingToCanvasRotation(velAngle) {
  return Math.PI / 2 - velAngle;
}
