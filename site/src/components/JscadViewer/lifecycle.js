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
export function resizeToContainer({ el, renderer, camera, height }) {
  const width = el.clientWidth;
  if (!width) return false;
  renderer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  return true;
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
