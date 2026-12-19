import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

// Sizes of the committed images (scripts/generate-infographics.js, 16:9 and 9:16).
const LANDSCAPE = { width: 1280, height: 720 };
const PORTRAIT = { width: 720, height: 1280 };

/**
 * A process infographic in two orientations: tall on phones, wide elsewhere.
 * `id` names the files in static/img/infographics/. `alt` carries the same facts
 * as the image; the Mermaid block under it on the page stays the record.
 */
export default function Infographic({ id, alt }) {
  const landscape = useBaseUrl(`/img/infographics/${id}--landscape.jpg`);
  const portrait = useBaseUrl(`/img/infographics/${id}--portrait.jpg`);
  return (
    <picture>
      <source media="(max-width: 768px)" srcSet={portrait} width={PORTRAIT.width} height={PORTRAIT.height} />
      <img className={styles.image} src={landscape} alt={alt} width={LANDSCAPE.width} height={LANDSCAPE.height} loading="lazy" />
    </picture>
  );
}
