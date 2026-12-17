import clsx from 'clsx';
import { fmt } from './format';
import styles from './calculator.module.css';

/**
 * Building blocks for an interactive calculator. They are presentational: a
 * calculator keeps its own state, does its physics in a plain .js module and
 * puts the results into these. All colours come from the kit's tokens, so a
 * calculator built from them is readable in both colour modes.
 */

/** The outer frame: sets the colour tokens, then a title and an optional lead line. */
export function Calculator({ title, lead, className, children }) {
  return (
    <section className={clsx(styles.wrapper, className)}>
      <h2>{title}</h2>
      {lead && <p className={styles.lead}>{lead}</p>}
      {children}
    </section>
  );
}

/** A row of panels (`variant` "inputs", the default) or of graph panels ("graphs"). */
export function CalcGrid({ variant = 'inputs', children }) {
  return <div className={variant === 'graphs' ? styles.graphs : styles.grid}>{children}</div>;
}

/** A titled group of fields. */
export function CalcPanel({ title, children }) {
  return (
    <div className={styles.panel}>
      <h3>{title}</h3>
      {children}
    </div>
  );
}

/**
 * A labelled slider with its value shown beside it. `unit` is appended to the
 * value as given (" t", "%"). `shown` replaces `value` in the text when a
 * calculator displays a corrected figure; `note` is added in brackets. The text
 * is also the input's aria-valuetext. `onChange` gets the value as a number.
 */
export function RangeField({ label, min, max, step = 1, value, onChange, unit = '', digits = 0, shown, note }) {
  const text = `${fmt(shown ?? value, digits)}${unit}`;
  const full = note ? `${text} (${note})` : text;
  return (
    <label className={styles.field}>
      {label}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={full}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className={styles.fieldValue}>{full}</span>
    </label>
  );
}

/** Result tiles. Each item is { title, value, warn? }; `warn` marks the tile with an accent. */
export function KpiGrid({ items }) {
  return (
    <div className={styles.kpis}>
      {items.map(({ title, value, warn }) => (
        <article key={title} className={warn ? styles.warn : undefined}>
          <h4>{title}</h4>
          <p>{value}</p>
        </article>
      ))}
    </div>
  );
}

/** A list of warnings, announced to screen readers. Renders nothing when empty. */
export function Warnings({ items }) {
  if (items.length === 0) return null;
  return (
    <ul className={styles.warnings} role="alert">
      {items.map((w) => (
        <li key={w}>{w}</li>
      ))}
    </ul>
  );
}

/** A panel that holds a graph. */
export function GraphPanel({ title, children }) {
  return (
    <section className={styles.graphPanel}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

/**
 * A table under a title. `columns` are { key, label, format? } and `rows` are
 * objects with a unique `key`; `format(value, row)` turns a cell into text.
 */
export function SpecTable({ title, columns, rows }) {
  return (
    <div className={styles.tableWrap}>
      {title && <h3>{title}</h3>}
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              {columns.map((c) => (
                <td key={c.key}>{c.format ? c.format(row[c.key], row) : row[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The small print under a calculator: what the model assumes. */
export function Footnote({ children }) {
  return <p className={styles.footnote}>{children}</p>;
}

export default Calculator;
