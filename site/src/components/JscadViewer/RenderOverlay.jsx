import React, { useState } from 'react';
import styles from './styles.module.css';

/**
 * Path of the committed render for one viewer mode, or null. Names follow
 * scripts/lib/viewer-manifest.js: the first mode is `<page>.jpg`.
 */
export function renderPath(sourceUrl, mode, index) {
  const page = sourceUrl?.match(/^\/models\/([\w.-]+)\.jscad\.js$/)?.[1];
  if (!page || !mode?.imaginePrompt) return null;
  const id = index === 0 ? page : `${page}--${mode.params?.mode}`;
  return `/img/grok-renders/${id}.jpg`;
}

/**
 * The render drawn over the 3D canvas. It stays invisible until it has loaded,
 * so a mode with no committed image shows the plain model. Pointer events pass
 * through, so the first drag already moves the model.
 */
export default function RenderOverlay({ src, alt, height }) {
  const [loadedSrc, setLoadedSrc] = useState(null);
  return (
    <div
      className={styles.renderOverlay}
      style={{ height, visibility: loadedSrc === src ? 'visible' : 'hidden' }}
    >
      <img key={src} className={styles.renderImage} src={src} alt={alt} onLoad={() => setLoadedSrc(src)} />
      <span className={styles.renderCaption}>AI render · click or drag for the 3D model</span>
    </div>
  );
}
