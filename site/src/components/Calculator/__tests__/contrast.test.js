import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import { contrastRatio, composite } from '../../../utils/contrast';

const css = fs.readFileSync(path.join(__dirname, '../calculator.module.css'), 'utf8');
const plannerCss = fs.readFileSync(path.join(__dirname, '../../NoseDescentPlanner/styles.module.css'), 'utf8');

/** Reads the `--calc-*` custom properties from the rule that starts with `selector`. */
function tokens(selector) {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`No rule for ${selector}`);
  const body = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/--(calc-[a-z-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

const light = tokens('.wrapper');
const darkOverrides = tokens("[data-theme='dark'] .wrapper");
const modes = {
  light,
  dark: { ...light, ...darkOverrides },
};

// [foreground token, background token, minimum ratio, what it is]
const pairs = [
  ['calc-text', 'calc-surface', 4.5, 'body text on the wrapper'],
  ['calc-text', 'calc-panel', 4.5, 'headings, labels and KPI values on a panel'],
  ['calc-muted', 'calc-surface', 4.5, 'lead and footnote text'],
  ['calc-muted', 'calc-panel', 4.5, 'KPI titles and slider values'],
  ['calc-text', 'calc-th-bg', 4.5, 'table header text'],
  ['calc-axis-label', 'calc-graph-bg', 4.5, 'graph axis labels'],
  ['calc-point-label', 'calc-graph-bg', 4.5, 'graph point labels'],
  ['calc-axis', 'calc-graph-bg', 3, 'graph axes'],
  ['calc-line', 'calc-graph-bg', 3, 'velocity line and points'],
  ['calc-fill-to', 'calc-track', 3, 'propellant bar against its track'],
  ['calc-fill-from', 'calc-track', 3, 'start of the propellant bar'],
  ['calc-warn', 'calc-panel', 3, 'warning accent beside a tile'],
  ['calc-warn', 'calc-surface', 3, 'warning accent beside the warning list'],
];

describe('calculator colour tokens', () => {
  for (const [mode, set] of Object.entries(modes)) {
    describe(`${mode} mode`, () => {
      it.each(pairs)('%s on %s is at least %s:1 (%s)', (fg, bg, min) => {
        expect(set[fg], `missing ${fg}`).toBeDefined();
        expect(set[bg], `missing ${bg}`).toBeDefined();
        expect(contrastRatio(set[fg], set[bg])).toBeGreaterThanOrEqual(min);
      });

      it('warning text stays readable over the amber tint', () => {
        const tint = composite('rgba(210, 153, 34, 0.1)', set['calc-surface']);
        const bg = `rgb(${tint.r}, ${tint.g}, ${tint.b})`;
        expect(contrastRatio(set['calc-text'], bg)).toBeGreaterThanOrEqual(4.5);
      });
    });
  }

  it('the dark block sets every token the light block does, so none falls back silently', () => {
    expect(Object.keys(darkOverrides).sort()).toEqual(Object.keys(light).sort());
  });

  it('the kit stylesheet has no colour literals outside the token blocks and the warning tint', () => {
    const outside = css
      .replace(/\.wrapper \{[^}]*\}/, '')
      .replace(/\[data-theme='dark'\] \.wrapper \{[^}]*\}/, '');
    const literals = [...outside.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g)].map((m) => m[0]);
    expect(literals).toEqual(['rgba(210, 153, 34, 0.1)']);
  });

  it('a calculator stylesheet that borrows the tokens has no colour literals at all', () => {
    expect([...plannerCss.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g)]).toEqual([]);
  });
});
