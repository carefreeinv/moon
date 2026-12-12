/**
 * Idle behaviour of the viewer, kept out of the component so it can be tested
 * without WebGL: when the model starts to orbit by itself and when the render
 * comes back over it.
 */

/** Quiet time before the camera starts to orbit. */
export const ORBIT_DELAY_MS = 3000;
/** Seconds for one full turn of the auto-orbit. */
export const ORBIT_TURN_S = 120;
/** Quiet time, over which the render is hidden, before it fades back in. */
export const RENDER_RETURN_MS = 30000;
/** How long the render takes to fade back to opaque. */
export const FADE_MS = 3000;

/**
 * What an idle viewer should do now.
 *
 * `phase` is the render overlay: 'opaque' covers the model, 'hidden' is out of
 * the way, 'fading' is on its way back to opaque.
 *
 * @param {{idleMs: number, phase: 'opaque'|'fading'|'hidden', hasRender: boolean, canOrbit: boolean}} state
 * @returns {{orbit: boolean, fade: boolean}}
 */
export function idlePlan({ idleMs, phase, hasRender, canOrbit }) {
  const covered = hasRender && phase === 'opaque';
  return {
    orbit: canOrbit && !covered && idleMs >= ORBIT_DELAY_MS,
    fade: hasRender && phase === 'hidden' && idleMs > RENDER_RETURN_MS,
  };
}
