// Turns the solids the viewer has on screen into a binary STL a slicer can open.
// Pure: the JSCAD modeling module and the STL serializer are passed in, so the
// page only loads the serializer when Print is clicked.

// 1 real metre is 100 model units and a slicer reads millimetres. At 1:N a
// metre prints as 1000/N mm, so these ratios give 1 m = 20, 10 or 5 mm.
export const PRINT_SCALES = [50, 100, 200];
export const DEFAULT_PRINT_SCALE = 100;

// Modes drawn cut open or sliced are not solids to print.
const UNPRINTABLE_MODES = ['interior', 'cutaway', 'section'];

export function isPrintable(mode) {
  if (!mode || mode.printable === false) return false;
  return !UNPRINTABLE_MODES.includes(mode.params?.mode);
}

function bytesOf(chunk) {
  if (chunk instanceof Uint8Array) return new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength);
  return new Uint8Array(chunk);
}

// `ratio` is the N of 1:N. Solids that are not 3D (2D shapes, paths) are skipped.
export function stlBytes(jscad, serializer, solids, ratio = DEFAULT_PRINT_SCALE) {
  // 1 m is 100 model units and 1000/ratio mm in print, so one unit is 10/ratio mm.
  const factor = 10 / ratio;
  const geom3 = jscad.geometries.geom3;
  const parts = [solids].flat(Infinity)
    .filter((g) => g && geom3.isA(g))
    .map((g) => jscad.transforms.scale([factor, factor, factor], g));
  if (!parts.length) throw new Error('nothing to print: the model has no 3D solids');
  const chunks = serializer.serialize({ binary: true }, ...parts).map(bytesOf);
  const out = new Uint8Array(chunks.reduce((n, c) => n + c.byteLength, 0));
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.byteLength; }
  return out;
}

const ascii = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// <page>-<mode>-1to<N>.stl, from the source path and params, never the label (which can carry emoji).
export function stlFileName(sourceUrl, mode, ratio = DEFAULT_PRINT_SCALE) {
  const slug = ascii((sourceUrl?.match(/([\w-]+)\.jscad\.js$/) ?? [])[1]) || 'model';
  const name = ascii(mode?.params?.mode) || 'model';
  return `${slug}-${name}-1to${ratio}.stl`;
}
