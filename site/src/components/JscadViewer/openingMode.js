// Which mode a viewer opens on. The render drawn over the viewer belongs to the
// mode it opens on, so prefer one that has a committed render: an Interior mode
// first (the old rule), then the first mode with any render. A page with no
// render keeps the old rule.

/**
 * Id of the committed render for one viewer mode, or null. Names follow
 * scripts/lib/viewer-manifest.js: the first mode is `<page>`, the rest
 * `<page>--<mode>`. A mode with no `imaginePrompt` has no render.
 */
export function renderId(sourceUrl, mode, index) {
  const page = sourceUrl?.match(/^\/models\/([\w.-]+)\.jscad\.js$/)?.[1];
  if (!page || !mode?.imaginePrompt) return null;
  return index === 0 ? page : `${page}--${mode.params?.mode}`;
}

export function openingModeIndex(modes, sourceUrl, renderIds) {
  const has = (m, i) => {
    const id = renderId(sourceUrl, m, i);
    return id !== null && renderIds.includes(id);
  };
  const isInterior = (m) => m.params?.mode === 'interior';
  const first = (test) => modes.findIndex((m, i) => test(m, i));
  for (const test of [(m, i) => isInterior(m) && has(m, i), has, isInterior]) {
    const i = first(test);
    if (i >= 0) return i;
  }
  return 0;
}
