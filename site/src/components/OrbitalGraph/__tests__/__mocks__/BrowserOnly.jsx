// Minimal BrowserOnly stub for Vitest/jsdom: just renders children directly.
export default function BrowserOnly({ children, fallback }) {
  if (typeof children === 'function') return children();
  return children ?? fallback ?? null;
}
