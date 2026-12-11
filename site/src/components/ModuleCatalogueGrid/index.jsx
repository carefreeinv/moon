import { useEffect, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import manifest from '@site/data/modules';
import styles from './styles.module.css';

// ---------------------------------------------------------------------------
// Single module tile
// Image priority: /img/grok-renders/{id}.jpg → /img/thumbnails/{id}.svg → placeholder
// The images are committed static files (regenerate with `npm run build-images`).
// <img src> is not rewritten by Docusaurus, so paths go through useBaseUrl.
// ---------------------------------------------------------------------------
function ModuleTile({ module }) {
  // 0 = try grok render, 1 = try svg thumbnail, 2 = show placeholder.
  // A missing file fails its request and moves to the next stage.
  const [imgStage, setImgStage] = useState(0);
  const imgRef = useRef(null);

  // The server-rendered <img> can fail before React attaches onError, so catch
  // an already-failed render on mount.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && !img.naturalWidth) setImgStage(1);
  }, []);

  const renderSrc = useBaseUrl(`/img/grok-renders/${module.id}.jpg`);
  const thumbSrc = useBaseUrl(`/img/thumbnails/${module.id}.svg`);
  const imgSrc =
    imgStage === 0 ? renderSrc :
    imgStage === 1 ? thumbSrc  : null;

  // Link target is absolute, not `./${module.id}`: this grid renders on
  // /docs/modules, whose relative base is /docs/, so a relative link would
  // resolve to /docs/<id> and miss the modules/ segment.
  return (
    <Link to={`/docs/${module.docId ?? `modules/${module.id}`}`} className={styles.tile}>
      <div className={styles.imageWrap}>
        {imgSrc ? (
          <img
            ref={imgRef}
            src={imgSrc}
            alt={module.title}
            className={`${styles.tileImg}${imgStage === 0 ? ` ${styles.grokImg}` : ''}`}
            loading="lazy"
            onError={() => setImgStage(imgStage + 1)}
          />
        ) : (
          <div className={styles.placeholder}>
            <span className={styles.placeholderText}>
              {module.title.replace(/^star/i, '').toLowerCase()}
            </span>
          </div>
        )}
      </div>
      <div className={styles.tileInfo}>
        <strong className={styles.tileTitle}>{module.title}</strong>
        <span className={styles.tileCls}>{module.class}</span>
        <span className={styles.tilePurpose}>{module.purpose}</span>
      </div>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Exported grid component
// ---------------------------------------------------------------------------
export default function ModuleCatalogueGrid() {
  return (
    <div className={styles.grid}>
      {manifest.modules.map(m => <ModuleTile key={m.id} module={m} />)}
    </div>
  );
}
