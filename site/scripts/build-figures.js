#!/usr/bin/env node
// Patent-draft style line drawings for the docs: black ink on a transparent
// sheet, hatching for solid material, numbered reference callouts and a legend.
// Run `node scripts/build-figures.js` after editing; the SVGs are committed.
'use strict';

const fs = require('fs');
const path = require('path');

const OUT = path.resolve(__dirname, '../static/img/figures');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attrs = (o) => Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ');
const fill = (hatch) => (hatch ? `url(#${hatch})` : 'none');

const rect = (x, y, w, h, hatch, extra = {}) =>
  `<rect ${attrs({ x, y, width: w, height: h, fill: fill(hatch), ...extra })}/>`;
const circle = (cx, cy, r, hatch, extra = {}) =>
  `<circle ${attrs({ cx, cy, r, fill: fill(hatch), ...extra })}/>`;
const shape = (d, hatch, extra = {}) => `<path ${attrs({ d, fill: fill(hatch), ...extra })}/>`;
const line = (x1, y1, x2, y2, extra = {}) => `<line ${attrs({ x1, y1, x2, y2, ...extra })}/>`;
const dash = { 'stroke-dasharray': '7 5', 'stroke-width': 1 };
const arrow = (x1, y1, x2, y2) => line(x1, y1, x2, y2, { 'marker-end': 'url(#arrow)' });
const text = (x, y, s, extra = {}) =>
  `<text ${attrs({ x, y, 'text-anchor': 'middle', stroke: 'none', fill: '#000', ...extra })}>${esc(s)}</text>`;

// Reference numeral at (x, y) with a curved lead line to the part at (px, py).
const ref = (n, x, y, px, py) => {
  const dx = x - px;
  const dy = y - py;
  const len = Math.hypot(dx, dy) || 1;
  const sx = x - (dx / len) * 14;
  const sy = y - (dy / len) * 14;
  const mx = (sx + px) / 2 - (dy / len) * 10;
  const my = (sy + py) / 2 + (dx / len) * 10;
  return `${shape(`M${sx} ${sy} Q${mx} ${my} ${px} ${py}`, null, { 'stroke-width': 1 })}${text(x, y + 5, String(n))}`;
};

// Dimension line with end ticks.
const dim = (x1, y1, x2, y2, label) => {
  const vertical = Math.abs(x1 - x2) < 1;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return [
    line(x1, y1, x2, y2, { 'marker-start': 'url(#arrow)', 'marker-end': 'url(#arrow)', 'stroke-width': 1 }),
    vertical
      ? text(mx - 8, my, label, { transform: `rotate(-90 ${mx - 8} ${my})` })
      : text(mx, my - 8, label),
  ].join('');
};

const hatches = `<defs>
<pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#000" stroke-width="1"/></pattern>
<pattern id="cross" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V8M0 0H8" stroke="#000" stroke-width="0.8" fill="none"/></pattern>
<pattern id="stipple" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="1" fill="#000"/><circle cx="8" cy="8" r="0.8" fill="#000"/></pattern>
<pattern id="water" width="16" height="8" patternUnits="userSpaceOnUse"><path d="M0 4q4-3 8 0t8 0" stroke="#000" stroke-width="0.8" fill="none"/></pattern>
<marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#000"/></marker>
</defs>`;

// A part filled white hides what was drawn before it. The sheet is transparent,
// so turn each of those into a mask that cuts the earlier ink away instead of
// painting over it.
const WHITE_SHAPE = /<(?:rect|circle|path) [^>]*fill="#fff"[^>]*\/>/g;

function knockOut(body, width, height) {
  const masks = [];
  let ink = '';
  let end = 0;
  for (const match of body.matchAll(WHITE_SHAPE)) {
    const id = `cut${masks.length}`;
    const hole = match[0].replace('fill="#fff"', 'fill="#000" stroke="none"');
    masks.push(
      `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="#fff"/>${hole}</mask>`,
    );
    ink = `<g mask="url(#${id})">${ink}${body.slice(end, match.index)}</g>${match[0].replace('fill="#fff"', 'fill="none"')}`;
    end = match.index + match[0].length;
  }
  return { masks: masks.join('\n'), ink: ink + body.slice(end) };
}

// One figure: the drawing area, then the title and a numbered legend under it.
function figure({ title, width = 720, height, parts, legend = [], note }) {
  const rows = legend.length;
  const total = height + 46 + rows * 22 + (note ? 28 : 0) + 12;
  const key = legend.map(([n, label], i) =>
    text(60, height + 62 + i * 22, `${n} — ${label}`, {
      'text-anchor': 'start',
    }),
  );
  const { masks, ink } = knockOut(parts.join('\n'), width, total);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${total}" width="${width}" height="${total}" role="img" aria-label="${esc(title)}" font-family="Helvetica, Arial, sans-serif" font-size="15">
${hatches}
<defs>${masks}</defs>
<g stroke="#000" stroke-width="1.6" stroke-linejoin="round" fill="none">
${ink}
</g>
${text(width / 2, height + 26, title, { 'font-weight': 'bold', 'font-size': 17 })}
${key.join('\n')}
${note ? text(width / 2, total - 16, note, { 'font-style': 'italic', 'font-size': 13 }) : ''}
</svg>
`;
}

const FIGURES = {};
const add = (name, spec) => { FIGURES[name] = spec; };

const dims = require('./figure-dims');
const D = Object.fromEntries(Object.entries(dims).map(([k, v]) => [k, v.value]));

// A true-scale view: model metres (x right, y up) to page units.
const view = (ox, oy, s) => ({
  s,
  x: (v) => +(ox + v * s).toFixed(2),
  y: (v) => +(oy - v * s).toFixed(2),
  d: (v) => +(v * s).toFixed(2),
});

// Scale bar `metres` long with its left end at (x, y).
const scaleBar = (v, x, y, metres) =>
  [
    line(x, y, x + v.d(metres), y, { 'stroke-width': 4 }),
    line(x, y - 7, x, y + 7),
    line(x + v.d(metres), y - 7, x + v.d(metres), y + 7),
    text(x + v.d(metres) / 2, y + 22, `${metres} m`),
  ].join('');

require('./figures')({ D, add, view, scaleBar, rect, circle, shape, line, dash, arrow, text, ref, dim });
require('./floor-plans')({ add, view, scaleBar, shape, line, text, ref });

function build() {
  return Object.fromEntries(Object.entries(FIGURES).map(([name, spec]) => [name, figure(spec)]));
}

if (require.main === module) {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, svg] of Object.entries(build())) fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
}

module.exports = { build, OUT };
