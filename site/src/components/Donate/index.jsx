import clsx from 'clsx';
import { DONATE_URL, COPY } from '@site/src/donate';
import styles from './styles.module.css';

export function DonateButton({ children = COPY.button, className, small = false }) {
  return (
    <a
      className={clsx('button button--primary', small && 'button--sm', styles.button, className)}
      href={DONATE_URL}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}

/** One line of text with a Donate button after it. */
export default function DonateCta({ line = COPY.page, compact = false, className }) {
  return (
    <aside className={clsx(styles.cta, compact && styles.compact, className)} aria-label="Support the project">
      <p className={styles.line}>{line}</p>
      <DonateButton small={compact} />
    </aside>
  );
}
