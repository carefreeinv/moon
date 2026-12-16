import { useCallback, useEffect, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

export const SLIDE_MS = 7000;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return undefined;
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);
  return reduced;
}

/** True while the element is on screen and the tab is visible. */
function useWatchable(ref) {
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    const observer = typeof IntersectionObserver === 'undefined' ? null
      : new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    if (observer && ref.current) observer.observe(ref.current);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
    };
  }, [ref]);
  return inView && tabVisible;
}

function keyboardFocus(element) {
  try { return element.matches(':focus-visible'); } catch { return true; }
}

export default function RenderSlideshow({ slides }) {
  const base = useBaseUrl('/img/grok-renders/');
  const root = useRef(null);
  const [index, setIndex] = useState(0);
  const [previous, setPrevious] = useState(null);
  const [requested, setRequested] = useState(() => new Set([0]));
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduced = useReducedMotion();
  const watchable = useWatchable(root);
  const running = !reduced && !userPaused && !hovered && !focused && watchable;

  const total = slides.length;
  const go = useCallback((to) => {
    const next = (to + total) % total;
    setPrevious(index);
    setIndex(next);
  }, [index, total]);

  // Request the shown image and the one after it; images already fetched stay.
  useEffect(() => {
    setRequested((seen) => new Set([...seen, index, (index + 1) % total]));
  }, [index, total]);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => go(index + 1), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [running, index, go]);

  return (
    <section
      ref={root}
      className={styles.show}
      aria-roledescription="carousel"
      aria-label="Module renders"
      data-running={running}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(e) => setFocused(keyboardFocus(e.target))}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
    >
      <div className={styles.frame}>
        {slides.map((slide, i) => {
          if (!requested.has(i)) return null;
          const active = i === index;
          // The outgoing slide keeps moving while it fades, or it would jump.
          const moving = !reduced && (active || i === previous);
          return (
            <Link
              key={slide.file}
              to={slide.to}
              className={`${styles.slide} ${active ? styles.active : ''}`}
              aria-hidden={!active}
              tabIndex={active ? 0 : -1}
            >
              <img
                className={moving ? (i % 2 ? styles.zoomOut : styles.zoomIn) : undefined}
                style={{ transformOrigin: slide.focus, animationPlayState: running ? 'running' : 'paused' }}
                src={base + slide.file}
                alt=""
                width="1280"
                height="720"
              />
              <span className={styles.caption}>
                <strong>{slide.title}</strong>
                <span>{slide.line}</span>
                <em>AI render</em>
              </span>
            </Link>
          );
        })}
      </div>
      <div className={styles.controls}>
        <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide">‹</button>
        {!reduced && (
          <button type="button" onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? 'Play slideshow' : 'Pause slideshow'}>
            {userPaused ? '▶' : '❚❚'}
          </button>
        )}
        <button type="button" onClick={() => go(index + 1)} aria-label="Next slide">›</button>
        <div className={styles.dots}>
          {slides.map((slide, i) => (
            <button
              key={slide.file}
              type="button"
              className={i === index ? styles.dotActive : styles.dot}
              aria-label={`Slide ${i + 1}: ${slide.title}`}
              aria-current={i === index}
              onClick={() => i !== index && go(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
