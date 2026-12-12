// The box that camera views are measured against.
//
// Saved views are fractions of the model's largest dimension, taken from the
// centre of this box. Large flat discs (regolith caps, ground plates) would
// stretch the box far beyond the craft and push every view off the craft, so
// they are left out of the frame. CommonJS so the Node scripts can share it.
'use strict';

const FLAT_RATIO = 0.12;   // thickness / width below which a part is a flat plate
const WIDE_RATIO = 1.6;    // a plate this many times wider than the craft is ground

// Axis-aligned box of one geometry's polygons, in model (Z-up) coordinates.
function polygonsBox(polys) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const poly of polys) {
    for (const v of poly.vertices) {
      for (let k = 0; k < 3; k++) {
        if (v[k] < min[k]) min[k] = v[k];
        if (v[k] > max[k]) max[k] = v[k];
      }
    }
  }
  return { min, max };
}

const width = (b) => Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1]);
const thick = (b) => b.max[2] - b.min[2];
const isFlat = (b) => thick(b) < FLAT_RATIO * width(b);

// Boxes of the craft itself: every box except ground plates. If everything is
// flat or ground, all boxes are kept.
function craftBoxes(boxes) {
  const solid = boxes.filter((b) => !isFlat(b));
  if (!solid.length) return boxes;
  const craftWidth = Math.max(...solid.map(width));
  const kept = boxes.filter((b) => !(isFlat(b) && width(b) > WIDE_RATIO * craftWidth));
  return kept.length ? kept : boxes;
}

// Union of boxes → { min, max, centre, maxDim } in model coordinates.
function frameBox(boxes) {
  const use = craftBoxes(boxes);
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const b of use) {
    for (let k = 0; k < 3; k++) {
      if (b.min[k] < min[k]) min[k] = b.min[k];
      if (b.max[k] > max[k]) max[k] = b.max[k];
    }
  }
  const centre = [0, 1, 2].map((k) => (min[k] + max[k]) / 2);
  const maxDim = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
  return { min, max, centre, maxDim };
}

module.exports = { polygonsBox, craftBoxes, frameBox };
