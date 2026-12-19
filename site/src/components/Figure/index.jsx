import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

// A line figure from static/img/figures. The explicit width/height reserve the
// sheet's box before the SVG loads (so a tall plan never collapses to zero
// height), loading is eager so the plan is not waiting on a scroll observer,
// and the caption keeps the section readable if the image fails to draw.
// The dark-mode ink inversion is scoped to this component only.
export default function Figure({ name, alt, width, height }) {
  const src = useBaseUrl(`/img/figures/${name}.svg`);
  return (
    <figure className={styles.figure}>
      <img
        className={styles.sheet}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="eager"
        decoding="async"
        style={{ aspectRatio: `${width} / ${height}` }}
      />
      <figcaption className={styles.caption}>{alt}</figcaption>
    </figure>
  );
}
