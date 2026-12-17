// WCAG 2.x contrast helpers, used by the tests that guard the site's colours.

/** Parses #rgb, #rrggbb, rgb() or rgba() into { r, g, b, a } (0-255, alpha 0-1). */
export function parseColor(value) {
  const text = String(value).trim().toLowerCase();
  let match = text.match(/^#([0-9a-f]{3})$/);
  if (match) {
    const [r, g, b] = [...match[1]].map((c) => parseInt(c + c, 16));
    return { r, g, b, a: 1 };
  }
  match = text.match(/^#([0-9a-f]{6})$/);
  if (match) {
    const n = match[1];
    return { r: parseInt(n.slice(0, 2), 16), g: parseInt(n.slice(2, 4), 16), b: parseInt(n.slice(4, 6), 16), a: 1 };
  }
  match = text.match(/^rgba?\(([^)]+)\)$/);
  if (match) {
    const [r, g, b, a = 1] = match[1].split(',').map((part) => Number(part.trim()));
    return { r, g, b, a };
  }
  throw new Error(`Cannot parse colour: ${value}`);
}

/** Lays a translucent colour over an opaque one. */
export function composite(top, under) {
  const fg = typeof top === 'string' ? parseColor(top) : top;
  const bg = typeof under === 'string' ? parseColor(under) : under;
  const mix = (a, b) => Math.round(a * fg.a + b * (1 - fg.a));
  return { r: mix(fg.r, bg.r), g: mix(fg.g, bg.g), b: mix(fg.b, bg.b), a: 1 };
}

function luminance({ r, g, b }) {
  const channel = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Contrast ratio between two colours; a translucent foreground is laid over the background first. */
export function contrastRatio(foreground, background) {
  const bg = parseColor(background);
  const fg = composite(foreground, bg);
  const [light, dark] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}
