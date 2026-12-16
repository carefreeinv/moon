// Camera presets, shared by the viewer and scripts/lib/model-snapshot.js, which
// draws each render's reference image from the same angle the viewer opens at.
// CommonJS so the Node script can require it.
'use strict';

// ---------------------------------------------------------------------------
// All camera positions are in Three.js world space.
// The group is rotated -90° around X so JSCAD Z-up maps to Three.js Y-up.
// Mapping from JSCAD [x, y, z] to Three.js: [x, z, -y]
const DEFAULT_VIEWS = {
  exterior: [
    // Just above ground plane at module base: camera at Y=-0.30 (above adapter ring / leg collars),
    // straight-on (X=0), slightly up-angled toward module mid-body.
    { label: 'Overview',       pos: [ 0.00, -0.30,  2.20], tgt: [0,  0.20,  0.00] },
    // Top-down: JSCAD [0, -0.05, 1.70] → THREE [0, 1.70, 0.05]
    { label: 'Top',            pos: [ 0.02,  1.70,  0.05], tgt: [0,  0.00,  0.00] },
    // Side: JSCAD [1.50, 0, 0.30] → THREE [1.50, 0.30, 0]
    { label: 'Side',           pos: [ 1.50,  0.30,  0.00], tgt: [0,  0.00,  0.00] },
    // Detail roof: JSCAD [0.30, -0.55, 0.52] → THREE [0.30, 0.52, 0.55]
    { label: 'Detail — roof',  pos: [ 0.30,  0.52,  0.55], tgt: [0,  0.42,  0.00] },
    // Detail base: JSCAD [0.40, -0.80, -0.32] → THREE [0.40, -0.32, 0.80]
    { label: 'Detail — base',  pos: [ 0.40, -0.32,  0.80], tgt: [0, -0.30,  0.00] },
  ],
  // For cutaway interior modes: camera above the open face at 3/4 oblique angle.
  // Cutaway removes the −Z_three half (= JSCAD +Y); camera sits at negative Z to look in.
  // Each level view places camera well ABOVE the target deck for a clear top-down angle.
  // For non-cutaway open-frame interiors (e.g. Starquiver), set mode.views directly.
  interior: [
    // High 3/4 overview — camera above module looking down across all decks.
    // First, because a mode opens on view 0 and the other presets can sit inside the hull.
    { label: 'Overview',     pos: [ 0.60,  0.80, -1.40], tgt: [0, -0.05,  0.18] },
    // Security-cam — outer wall edge at first-floor height, slight downward look across room.
    // THREE X ≈ 4.5 m / 19.5 m maxDim ≈ 0.23 (module radius); Y ≈ floor 1 + 0.5 m; Z ≈ -0 (cut face).
    { label: 'Ground floor', pos: [ 0.23, -0.29, -0.01], tgt: [0, -0.34,  0.32] },
    // Lower deck (~floor 1, THREE Y ≈ −0.33): camera high above it, steep downward look
    { label: 'Lower level',  pos: [ 0.45,  0.18, -0.88], tgt: [0, -0.33,  0.18] },
    // Mid deck (~floor 2, THREE Y ≈ −0.02): camera at mid-module top, ~30° down
    { label: 'Mid level',    pos: [ 0.42,  0.42, -0.80], tgt: [0, -0.02,  0.18] },
    // Upper deck (~floor 3, THREE Y ≈ 0.22): camera near module top, looking down
    { label: 'Upper level',  pos: [ 0.38,  0.60, -0.72], tgt: [0,  0.22,  0.15] },
  ],
  descent: [
    // JSCAD [0.55, -1.10, 0.90] → THREE [0.55, 0.90, 1.10]
    { label: 'Overview',       pos: [ 0.55,  0.90,  1.10], tgt: [0,  0.00,  0.00] },
    // JSCAD [0.35, -0.65, -0.38] → THREE [0.35, -0.38, 0.65]
    { label: 'Engines',        pos: [ 0.35, -0.38,  0.65], tgt: [0, -0.40,  0.00] },
    // JSCAD [0.35, -0.60, 0.55] → THREE [0.35, 0.55, 0.60]
    { label: 'Nose detail',    pos: [ 0.35,  0.55,  0.60], tgt: [0,  0.44,  0.00] },
    // JSCAD [1.50, 0, 0.10] → THREE [1.50, 0.10, 0]
    { label: 'Side profile',   pos: [ 1.50,  0.10,  0.00], tgt: [0,  0.00,  0.00] },
  ],
};

function getViewsForMode(mode) {
  if (!mode) return DEFAULT_VIEWS.exterior;
  if (mode.views && mode.views.length > 0) return mode.views;
  // Fall back to exterior views for any unrecognised mode (surface, station, moon, etc.)
  // so the camera is never left at the broken default which looks up from beneath the model.
  return DEFAULT_VIEWS[mode.params?.mode ?? ''] ?? DEFAULT_VIEWS.exterior;
}

module.exports = { DEFAULT_VIEWS, getViewsForMode };
