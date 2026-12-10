/**
 * Pure helpers for the JscadViewer's Three.js lifecycle, kept out of the
 * component so they can be tested without WebGL.
 */

/**
 * Model sources the viewer will fetch and evaluate: site-relative files under
 * /models/ only. The fetched text is run with `new Function`, so an absolute or
 * protocol-relative URL would run another origin's code in this page.
 */
const MODEL_SOURCE = /^\/models\/[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*\.jscad\.js$/;

export function isModelSourcePath(url) {
  return typeof url === 'string' && MODEL_SOURCE.test(url);
}

/**
 * Resize the renderer and camera to the container's width. A hidden container
 * (Edit mode) reports width 0; resizing to that would give the camera an
 * aspect of 0 and a degenerate projection, so it is skipped.
 *
 * @returns {boolean} whether anything was resized
 */
export function resizeToContainer({ el, renderer, camera, height, panel = null }) {
  const width = el.clientWidth;
  if (!width) return false;
  renderer.setSize(width, height);
  camera.aspect = width / height;
  applyPanelInset({ camera, width, height, panel });
  return true;
}

/**
 * Shift the projection so the model sits in the middle of whatever the floating
 * editor leaves uncovered: left of a side panel, above a bottom one. Above a
 * bottom panel little height is left, so the view also zooms out.
 *
 * @param {{offsetWidth: number, offsetHeight: number}|null} panel
 */
export function applyPanelInset({ camera, width, height, panel }) {
  if (!width) return;
  const side = panel && panel.offsetWidth < width - 2;
  camera.zoom = !panel || side ? 1 : Math.max(0.5, 1 - panel.offsetHeight / height + 0.15);
  if (!panel) camera.clearViewOffset();
  else camera.setViewOffset(
    width, height,
    side ? panel.offsetWidth / 2 : 0,
    side ? 0 : panel.offsetHeight / 2,
    width, height,
  );
  camera.updateProjectionMatrix();
}

/**
 * Release everything a viewer instance holds: OrbitControls listeners
 * (including the keydown listener it puts on the document), scene geometry,
 * materials and textures, and the WebGL context, then detach the canvas.
 *
 * Each argument may be null when initialisation stopped early.
 */
export function disposeViewer({ controls, scene, renderer, container }) {
  controls?.dispose();
  scene?.traverse((obj) => {
    obj.geometry?.dispose();
    const materials = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (const m of materials) {
      m.map?.dispose();
      m.dispose();
    }
  });
  if (renderer) {
    renderer.dispose();
    // dispose() alone does not release the WebGL context — the browser caps
    // live contexts (~16), so navigating across module pages in the SPA would
    // exhaust them and the next viewer would fail to create one.
    renderer.forceContextLoss();
    if (container && renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  }
}
