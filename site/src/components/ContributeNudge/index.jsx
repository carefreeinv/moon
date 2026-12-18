import clsx from 'clsx';
import { COPY } from '@site/src/contribute';
import styles from './styles.module.css';

/** One quiet line between a page's sections; the link opens the page's source in GitHub's editor. */
export default function ContributeNudge({ href, variant = 0, className }) {
  const [before, label, after] = COPY[Number(variant)] ?? COPY[0];
  return (
    <aside className={clsx(styles.nudge, className)} aria-label="Contribute">
      <p className={styles.line}>
        {before}
        <a href={href} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
        {after}
      </p>
    </aside>
  );
}
