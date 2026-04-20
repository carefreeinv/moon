import React, { useState, useRef, useEffect } from 'react';
import DocSidebar from '@theme-original/DocSidebar';
import styles from './styles.module.css';

const FILTERS = [
  { label: 'Habitat',         value: 'habitat' },
  { label: 'Daily Life',      value: 'daily-life' },
  { label: 'Health & Safety', value: 'health-safety' },
  { label: 'Mobility',        value: 'mobility' },
  { label: 'Work',            value: 'work' },
  { label: 'Life Support',    value: 'life-support' },
  { label: 'Power',           value: 'power' },
  { label: 'ISRU',            value: 'isru' },
  { label: 'Construction',    value: 'construction' },
  { label: 'Governance',      value: 'governance' },
];

/** Recursively keep items matching ANY of the active tags.
 *  Categories survive if any child survives.
 *  Root-level doc items (no tags) are always kept. */
function filterItems(items, activeTags, isRoot = false) {
  const result = [];
  for (const item of items) {
    if (item.type === 'category') {
      const filtered = filterItems(item.items ?? [], activeTags, false);
      if (filtered.length > 0) {
        result.push({ ...item, items: filtered, collapsed: false });
      }
    } else if (isRoot) {
      result.push(item);
    } else {
      const tags = item.customProps?.tags ?? [];
      if (tags.some((t) => activeTags.has(t))) {
        result.push(item);
      }
    }
  }
  return result;
}

export default function DocSidebarWrapper(props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(new Set());
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function toggle(value) {
    setActive((prev) => {
      const next = new Set(prev);
      next.has(value) ? next.delete(value) : next.add(value);
      return next;
    });
  }

  function clearAll() {
    setActive(new Set());
  }

  const isFiltered = active.size > 0;
  const sidebar = isFiltered
    ? filterItems(props.sidebar ?? [], active, true)
    : props.sidebar;

  return (
    <div className={styles.sidebarRoot}>
      <div className={styles.filterBar}>
        <div className={styles.dropdownWrap} ref={dropdownRef}>
          <button
            className={[styles.filterToggle, isFiltered ? styles.filterToggleActive : ''].join(' ')}
            onClick={() => setOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={open}
          >
            <span className={styles.filterIcon}>▾</span>
            Filter
            {isFiltered && (
              <span className={styles.filterCount}>{active.size}</span>
            )}
          </button>

          {isFiltered && (
            <button className={styles.clearBtn} onClick={clearAll} title="Clear filters">
              ✕
            </button>
          )}

          {open && (
            <div className={styles.dropdown} role="menu">
              {FILTERS.map((f) => {
                const checked = active.has(f.value);
                return (
                  <label key={f.value} className={styles.checkRow}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(f.value)}
                      className={styles.checkbox}
                    />
                    <span>{f.label}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <DocSidebar {...props} sidebar={sidebar} />
    </div>
  );
}
