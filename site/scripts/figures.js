// The drawings. Sizes come from figure-dims.js and are drawn to scale; a figure
// that cannot be (no published size) says so in its note.
'use strict';

module.exports = ({ D, add, view, scaleBar, rect, circle, shape, line, dash, arrow, text, ref, dim }) => {
  const TO_SCALE = 'Drawn to scale';
  const white = { fill: '#fff' };
  const thin = { 'stroke-width': 1 };
  const polar = (a, r) => [r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)];
  // Rectangle and circle given in metres: left, bottom, width, height.
  const box = (v, x, y, w, h, hatch, extra) => rect(v.x(x), v.y(y + h), v.d(w), v.d(h), hatch, extra);
  const disc = (v, x, y, r, hatch, extra) => circle(v.x(x), v.y(y), v.d(r), hatch, extra);
  const poly = (v, pts, hatch, extra) =>
    shape(`M${pts.map(([x, y]) => `${v.x(x)} ${v.y(y)}`).join('L')}Z`, hatch, extra);
  // Circular pressure hull in plan or section, wall hatched.
  const hull = (v, x, y, r, wall) => disc(v, x, y, r, 'hatch') + disc(v, x, y, r - wall, null, white);

  {
    // Startube: cross-section through a landed segment, on its legs.
    const v = view(360, 478, 100);
    const R = D.tubeOuterR;
    const cy = D.tubeGroundGap + R;
    const w = D.linerW / 2 + D.linerT;
    const h = D.linerH / 2 + D.linerT;
    const inner = R - D.tubeWall;
    const legX = R * 0.8;
    const legTop = cy - Math.sqrt(R * R - legX * legX);
    // Two utility runs in each of the four segments between liner and hull.
    const runs = [[0, h], [0, -h], [w, 0], [-w, 0]].flatMap(([px, py]) => {
      const out = Math.hypot(px, py);
      const r = (out + inner) / 2;
      const [ux, uy] = [px / out, py / out];
      return [-0.16, 0.16].map((o) => disc(v, ux * r - uy * o, cy + uy * r + ux * o, D.bundleR, 'cross'));
    });
    add('startube-section', {
      title: 'FIG. 1 — Startube cross-section, on its landing legs',
      height: 550,
      parts: [
        hull(v, 0, cy, R, D.tubeWall),
        box(v, -w, cy - h, 2 * w, 2 * h, 'hatch'),
        box(v, -D.linerW / 2, cy - D.linerH / 2, D.linerW, D.linerH, null, white),
        ...runs,
        ...[-1, 1].flatMap((s) => [
          line(v.x(s * legX), v.y(legTop), v.x(s * legX), v.y(0.06), { 'stroke-width': 9 }),
          box(v, s * legX - D.footR, 0, 2 * D.footR, 0.07, 'hatch'),
        ]),
        line(v.x(-2.9), v.y(0), v.x(2.9), v.y(0), { 'stroke-width': 3 }),
        dim(v.x(-D.linerW / 2), v.y(cy - 0.5), v.x(D.linerW / 2), v.y(cy - 0.5), '2.4 m clear'),
        dim(v.x(0.5), v.y(cy - D.linerH / 2), v.x(0.5), v.y(cy + D.linerH / 2), '2.2 m'),
        dim(v.x(-2.5), v.y(cy - R), v.x(-2.5), v.y(cy + R), '3.7 m OD'),
        dim(v.x(2.5), v.y(0), v.x(2.5), v.y(cy), '2.65 m'),
        scaleBar(v, 40, 520, 1),
        ref(10, 660, 70, v.x(R * 0.72), v.y(cy + R * 0.69)),
        ref(12, 660, 140, v.x(w - 0.02), v.y(cy + 0.8)),
        ref(14, 200, 40, v.x(-0.5), v.y(cy + 0.6)),
        ref(16, 660, 210, v.x((w + inner) / 2), v.y(cy + 0.45)),
        ref(18, 660, 280, v.x((w + inner) / 2 + D.bundleR), v.y(cy - 0.16)),
        ref(19, 660, 390, v.x(legX + 0.04), v.y(0.5)),
      ],
      legend: [
        [10, 'F9 stage hull, 8 cm wall'], [12, 'Rectangular inner liner, 1 × 1 m removable panels'],
        [14, 'Walk-upright corridor'], [16, 'Service pocket between liner face and hull (four)'],
        [18, 'Utility runs'], [19, 'Landing leg; hull clears the ground by 0.8 m'],
      ],
      note: TO_SCALE,
    });
  }

  {
    const v = view(360, 190, 34);
    const r = D.moduleR;
    add('stargarden-section', {
      title: 'FIG. 1 — Stargarden shielding, horizontal section',
      height: 400,
      parts: [
        hull(v, 0, 0, r, D.moduleWall),
        disc(v, 0, 0, r - D.moduleWall, 'water'),
        disc(v, 0, 0, r - D.moduleWall - D.gardenJacket, null, white),
        dim(v.x(-r), v.y(0), v.x(r), v.y(0), '9 m OD'),
        scaleBar(v, 40, 372, 2),
        ref(90, 640, 60, ...[v.x(polar(40, r - 0.07)[0]), v.y(polar(40, r - 0.07)[1])]),
        ref(92, 640, 200, v.x(r - D.moduleWall - 0.15), v.y(-0.4)),
        ref(94, 90, 70, v.x(-1.5), v.y(1.8)),
      ],
      legend: [[90, 'Outer hull (structural), 15 cm'], [92, 'Water jacket, 30 cm'], [94, 'Grow volume (pressurised)']],
      note: TO_SCALE,
    });
  }

  {
    const v = view(360, 110, 18);
    const r = D.moduleR;
    const H = D.burrowH;
    const zFloor = -H + 0.3;
    const collarOut = r * 1.08;
    add('starburrow-section', {
      title: 'FIG. 1 — Starburrow buried hub, vertical section',
      height: 505,
      parts: [
        rect(60, v.y(0), 600, v.d(H + 1.5), 'stipple'),
        box(v, -r, -H, 2 * r, H, 'hatch'),
        box(v, -r + D.moduleWall, -H + D.moduleWall, 2 * (r - D.moduleWall), H - 2 * D.moduleWall, null, white),
        box(v, -D.burrowCoreR, zFloor, 2 * D.burrowCoreR, H - 0.3, null),
        ...[1, 2, 3].flatMap((n) => [-1, 1].map((s) =>
          box(v, s < 0 ? -r + D.moduleWall : D.burrowCoreR, zFloor + n * D.burrowGallery,
            r - D.moduleWall - D.burrowCoreR, 0.12, 'hatch'))),
        ...[-1, 1].flatMap((s) => [
          box(v, s < 0 ? -collarOut : r - D.moduleWall, -D.burrowCollarH / 2, collarOut - r + D.moduleWall, D.burrowCollarH, 'cross'),
          box(v, s < 0 ? -collarOut - D.burrowDockL : collarOut, D.burrowCollarH / 2 - D.burrowDockR, D.burrowDockL, 2 * D.burrowDockR, null, white),
        ]),
        line(60, v.y(0), v.x(-collarOut - D.burrowDockL), v.y(0), { 'stroke-width': 3 }),
        line(v.x(collarOut + D.burrowDockL), v.y(0), 660, v.y(0), { 'stroke-width': 3 }),
        dim(v.x(-r), v.y(-H - 1.4), v.x(r), v.y(-H - 1.4), '9 m'),
        dim(v.x(-r - 2), v.y(-H), v.x(-r - 2), v.y(0), '18 m'),
        scaleBar(v, 560, 455, 4),
        ref(62, 600, 50, v.x(collarOut - 0.2), v.y(0.6)),
        ref(63, 120, 50, v.x(-collarOut - 0.6), v.y(1.4)),
        ref(64, 600, 190, v.x(r - 1), v.y(-5)),
        ref(65, 600, 250, v.x(0.8), v.y(-8)),
        ref(66, 120, 250, v.x(-r - 3), v.y(-10)),
        ref(68, 600, 340, v.x(r - 1), v.y(zFloor + 2 * D.burrowGallery)),
        ref(70, 120, 140, 130, v.y(0)),
      ],
      legend: [
        [62, 'Dock collar, at surface level'], [63, 'Dock port (six around the collar)'],
        [64, 'Pressurised hub'], [65, 'Central column, 4 m diameter'], [66, 'Regolith on all sides'],
        [68, 'Gallery floor, 4 m storeys'], [70, 'Lunar surface'],
      ],
      note: TO_SCALE,
    });
  }

  {
    // Stargarage is a 9 m round module: its plan is a circle.
    const v = view(360, 250, 42);
    const r = D.moduleR;
    const ri = r - D.moduleWall;
    const doorY = -Math.sqrt(r * r - (D.doorW / 2) ** 2);
    const pads = [[-3.6, -0.3], [-1.9, -0.3], [-0.2, -0.3]];
    add('stargarage-plan', {
      title: 'FIG. 1 — Stargarage floor plan',
      height: 500,
      parts: [
        hull(v, 0, 0, r, D.moduleWall),
        box(v, -D.doorW / 2, doorY - 0.3, D.doorW, 0.6, null, white),
        box(v, -D.doorW / 2, doorY, D.doorW, 3, null, dash),
        ...pads.map(([x, y]) => box(v, x, y, D.padW, D.padL)),
        line(v.x(-ri * 0.99), v.y(0.6), v.x(1.1), v.y(0.6), dash),
        ...[1.7, 2.5, 3.3].map((x) => box(v, x, -0.3, 0.3, 2.6, 'cross')),
        box(v, -2.4, 2.5, 2.2, 0.9),
        box(v, 0.3, 2.5, 2.0, 0.9),
        arrow(v.x(0), v.y(doorY - 0.2), v.x(0), v.y(doorY - 1.1)),
        dim(v.x(-D.doorW / 2), v.y(doorY + 0.9), v.x(D.doorW / 2), v.y(doorY + 0.9), '5.5 m door'),
        dim(v.x(-r), v.y(r + 0.5), v.x(r), v.y(r + 0.5), '9 m OD'),
        scaleBar(v, 40, 470, 2),
        ref(100, 620, 450, v.x(1.6), v.y(doorY + 1.5)),
        ref(102, 80, 250, v.x(-2), v.y(1)),
        ref(104, 640, 250, v.x(3.45), v.y(-0.2)),
        ref(106, 90, 90, v.x(-1.9), v.y(2.9)),
        ref(108, 640, 90, v.x(1.9), v.y(2.9)),
        ref(110, 90, 190, v.x(-3), v.y(0.6)),
      ],
      legend: [
        [100, 'Vehicle airlock, 5.5 m wide, 3 m deep'], [102, 'Vehicle bay: three tie-down pads'],
        [104, 'Drone bay: racks, charging, bench'], [106, 'EVA suit workshop'],
        [108, 'Field-repair shelf'], [110, 'Overhead crane rail'],
      ],
      note: 'Hull, door and pads to scale; fittings placed schematically',
    });
  }

  {
    const v = view(360, 242, 42);
    const r = D.moduleR;
    const zone = (x, y, n) => [disc(v, x, y, 0.55, null, dash), text(v.x(x), v.y(y) + 5, String(n))].join('');
    add('starworkshop-plan', {
      title: 'FIG. 1 — Starworkshop zone plan',
      height: 460,
      parts: [
        hull(v, 0, 0, r, D.moduleWall),
        line(v.x(-r + D.moduleWall), v.y(0), v.x(r - D.moduleWall), v.y(0), thin),
        line(v.x(0), v.y(r - D.moduleWall), v.x(0), v.y(-2.2), thin),
        line(v.x(-3.75), v.y(-2.2), v.x(3.75), v.y(-2.2), thin),
        zone(-2, 1.9, 120), zone(2, 1.9, 122), zone(-2, -1.1, 124), zone(2, -1.1, 126), zone(0, -3.2, 128),
        dim(v.x(-r), v.y(r + 0.5), v.x(r), v.y(r + 0.5), '9 m OD'),
        scaleBar(v, 40, 435, 2),
      ],
      legend: [
        [120, 'Metalworking: lathe, mill, drill press, grinder'], [122, 'Additive: FDM ×3, resin, metal SLM printers'],
        [124, 'Welding and forming: welder, folder, press'], [126, 'Electronics: ESD benches, test, PCB'],
        [128, 'Materials store and tool crib'],
      ],
      note: 'Hull to scale; zone boundaries are schematic',
    });
  }

  {
    const v = view(360, 470, 30);
    const zSpm = D.mountBaseH + D.mountH;
    const zCap = zSpm + D.spmH + D.interH;
    const cone = (z0, z1, r0, r1, hatch, extra) =>
      poly(v, [[-r0, z0], [r0, z0], [r1, z1], [-r1, z1]], hatch, extra);
    add('starevac-stack', {
      title: 'FIG. 1 — Starevac escape vehicle on its launch mount, elevation',
      height: 520,
      parts: [
        box(v, -D.mountBaseR, 0, 2 * D.mountBaseR, D.mountBaseH, 'hatch'),
        ...[-1, 1].map((s) => line(v.x(s * D.spmR), v.y(zSpm), v.x(s * 3.6), v.y(D.mountBaseH), { 'stroke-width': 5 })),
        ...[-1, 1].map((s) => {
          const x = s * D.spmR * 0.55;
          return poly(v, [[x - D.engineR * 0.4, zSpm], [x + D.engineR * 0.4, zSpm], [x + D.engineR, zSpm - D.engineH], [x - D.engineR, zSpm - D.engineH]], null);
        }),
        box(v, -D.spmR, zSpm, 2 * D.spmR, D.spmH),
        ...[-1, 1].map((s) => box(v, s < 0 ? -D.spmR - D.panelW : D.spmR, zSpm + D.spmH / 2 - D.panelH / 2, D.panelW, D.panelH, 'cross')),
        box(v, -D.spmR, zSpm + D.spmH, 2 * D.spmR, D.interH, 'hatch'),
        cone(zCap, zCap + D.heatShieldH, D.capsuleBaseR + 0.1, D.capsuleBaseR + 0.1, 'cross'),
        cone(zCap + D.heatShieldH, zCap + D.capsuleH, D.capsuleBaseR, D.capsuleTopR),
        cone(zCap + D.capsuleH, zCap + D.capsuleH + D.noseH, D.capsuleTopR, 0.2),
        line(40, v.y(0), 680, v.y(0), { 'stroke-width': 3 }),
        dim(v.x(-5.6), v.y(0), v.x(-5.6), v.y(zCap + D.capsuleH + D.noseH), '13.5 m'),
        dim(v.x(-D.capsuleBaseR), v.y(zCap + 1.2), v.x(D.capsuleBaseR), v.y(zCap + 1.2), '3.7 m'),
        scaleBar(v, 560, 495, 2),
        ref(150, 560, 90, v.x(1.3), v.y(zCap + 2)),
        ref(152, 560, 140, v.x(1.9), v.y(zCap + 0.1)),
        ref(154, 560, 185, v.x(1.9), v.y(zSpm + D.spmH + 0.25)),
        ref(158, 560, 240, v.x(1.2), v.y(zSpm + 2)),
        ref(160, 560, 350, v.x(D.spmR * 0.55 + 0.25), v.y(zSpm - 0.6)),
        ref(162, 200, 250, v.x(-D.spmR - 0.2), v.y(zSpm + 2)),
        ref(164, 200, 420, v.x(-3.2), v.y(1.8)),
      ],
      legend: [
        [150, 'Dragon capsule, 4 crew'], [152, 'Heat shield'], [154, 'Mating ring'],
        [158, 'Service and propulsion module (methalox tanks inside)'], [160, 'Main engines (ascent + TEI)'],
        [162, 'Solar panels'], [164, 'Launch mount'],
      ],
      note: TO_SCALE,
    });
  }

  {
    const s = 16;
    const v = view(170, 340, s);
    const L = D.quiverL;
    const F = D.quiverFrameR;
    const end = view(530, 190, 30);
    const ring = (n, r, rr, offset) =>
      Array.from({ length: n }, (_, i) => disc(end, ...polar(offset + (i * 360) / n, r), rr));
    add('starquiver-section', {
      title: 'FIG. 1 — Starquiver: (a) elevation, stowed for ascent; (b) end view of the tube bundle',
      height: 420,
      parts: [
        box(v, -F, 0, 2 * F, D.quiverBaseH, 'hatch'),
        ...[[0, D.quiverCentreR], [-D.quiverMidRing, D.quiverMidR], [D.quiverMidRing, D.quiverMidR],
          [-D.quiverSmallRing, D.quiverSmallR], [D.quiverSmallRing, D.quiverSmallR]]
          .map(([x, r]) => box(v, x - r, D.quiverBaseH, 2 * r, L)),
        dim(v.x(-F - 1), v.y(D.quiverBaseH), v.x(-F - 1), v.y(D.quiverBaseH + L), '18 m'),
        text(v.x(0), 372, '(a)'),
        disc(end, 0, 0, F, null, dash),
        hull(end, 0, 0, D.quiverCentreR, 0.08),
        ...ring(6, D.quiverMidRing, D.quiverMidR, 0),
        ...ring(12, D.quiverSmallRing, D.quiverSmallR, 15),
        dim(end.x(-F), end.y(-F - 0.6), end.x(F), end.y(-F - 0.6), '8.5 m'),
        text(end.x(0), 372, '(b)'),
        scaleBar(v, 250, 395, 4),
        ref(140, 50, 30, v.x(-0.9), v.y(D.quiverBaseH + L)),
        ref(142, 300, 90, v.x(2.2), v.y(14)),
        ref(144, 300, 340, v.x(F - 0.3), v.y(0.4)),
        ref(146, 690, 60, end.x(2.9), end.y(2.3)),
      ],
      legend: [[140, 'Open top (no dome)'], [142, 'Sealed tube, one cargo item inside'], [144, 'Descent ring / base plate'], [146, 'Outer frame ring']],
      note: 'Drawn to scale; (a) and (b) use different scales',
    });
  }

  {
    const v = view(360, 60, 45);
    const a = D.apertureD / 2;
    const t = D.throatD / 2;
    const depth = 4.5;
    add('pinwheel-catch', {
      title: 'FIG. 1 — Pinwheel catch net and water cushion',
      height: 440,
      parts: [
        shape(`M${v.x(-a)} ${v.y(0)}L${v.x(-t)} ${v.y(-depth)}H${v.x(t)}L${v.x(a)} ${v.y(0)}`, null, { 'stroke-width': 3 }),
        ...[0.2, 0.4, 0.6, 0.8].map((k) => line(v.x(-a + (a - t) * k), v.y(-depth * k), v.x(a - (a - t) * k), v.y(-depth * k), dash)),
        ...[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((x) => line(v.x(x), v.y(0), v.x((x * t) / a), v.y(-depth), dash)),
        box(v, -2, -depth - 2.5, 4, 2.5, 'water'),
        box(v, -0.5, 0.2, 1, 0.8, 'cross'),
        arrow(v.x(0), v.y(0.2), v.x(0), v.y(-1.6)),
        dim(v.x(-a), v.y(0.55), v.x(-0.8), v.y(0.55), '10 m aperture'),
        dim(v.x(-t), v.y(-depth + 0.35), v.x(t), v.y(-depth + 0.35), '2 m throat'),
        scaleBar(v, 40, 410, 2),
        ref(20, 660, 100, v.x(a - 1), v.y(-1.1)),
        ref(22, 660, 260, v.x(t), v.y(-depth)),
        ref(24, 660, 340, v.x(2), v.y(-depth - 1.5)),
        ref(26, 520, 24, v.x(0.5), v.y(0.6)),
      ],
      legend: [[20, 'Cone net (polyethylene)'], [22, 'Throat'], [24, 'Water cushion tank (pressurised)'], [26, 'Incoming block']],
      note: 'Aperture and throat to scale; cone depth, tank and block are schematic',
    });
  }

  {
    const v = view(360, 210, 12.5);
    const r = D.moduleR;
    const A = D.exoApothem;
    const hexAt = (cx, cy) => [30, 90, 150, 210, 270, 330].map((a) => polar(a, A / Math.cos(Math.PI / 6)))
      .map(([x, y]) => [cx + x, cy + y]);
    const neighbours = [0, 60, 120, 180, 240, 300].map((a) => polar(a, D.exoSpacing));
    const centres = [[0, 0], ...neighbours];
    add('starboost-cluster', {
      title: 'FIG. 1 — Cluster of seven: core and six laterals, Starexo frames face to face, end view',
      height: 420,
      parts: [
        ...centres.map(([x, y]) => poly(v, hexAt(x, y))),
        disc(v, 0, 0, r, 'hatch'),
        ...neighbours.flatMap(([x, y]) => [disc(v, x, y, r)]),
        ...centres.map(([x, y]) => disc(v, x, y, 1.6, 'stipple')),
        dim(v.x(-A), v.y(-2.9), v.x(A), v.y(-2.9), '10.4 m'),
        scaleBar(v, 40, 392, 5),
        ref(30, 630, 60, v.x(2.5), v.y(2.5)),
        ref(32, 630, 320, v.x(neighbours[5][0] + r - 0.5), v.y(neighbours[5][1])),
        ref(34, 90, 320, v.x(neighbours[3][0] - 1), v.y(neighbours[3][1] - 1)),
        ref(36, 90, 60, v.x(neighbours[2][0] - A + 0.4), v.y(neighbours[2][1] + 1.5)),
      ],
      legend: [[30, 'Core unit (hull hatched)'], [32, 'Lateral unit (six), 9 m hull'], [34, 'Engine'], [36, 'Starexo frame, 10.4 m flat to flat']],
      note: 'Hulls and frames to scale; engines schematic',
    });
  }

  {
    const v = view(360, 280, 7.4);
    const r = D.moduleR;
    const A = D.exoApothem;
    const corner = D.ringR;
    const faceR = corner + A;
    const hexAt = (cx, cy) => [30, 90, 150, 210, 270, 330].map((a) => polar(a, A / Math.cos(Math.PI / 6)))
      .map(([x, y]) => [cx + x, cy + y]);
    // Ring 2 of a honeycomb: six corner units on 0, 60 … 300 degrees, six between them.
    const units = Array.from({ length: 6 }, (_, i) => {
      const [cx, cy] = polar(i * 60, 2 * D.exoSpacing);
      const [sx, sy] = polar(i * 60 + 120, D.exoSpacing);
      return [[cx, cy], [cx + sx, cy + sy]];
    }).flat();
    // Starhome, 9 m wide and drawn 9 m deep, on each corner unit's free face.
    const home = (a) => [[faceR, -4.5], [faceR + 9, -4.5], [faceR + 9, 4.5], [faceR, 4.5]]
      .map(([x, y]) => { const [px, py] = polar(a, 1); return [x * px - y * py, x * py + y * px]; });
    add('starboost-ring', {
      title: 'FIG. 2 — Twelve-unit habitat ring, view along the engine (Z) axis',
      height: 540,
      parts: [
        disc(v, 0, 0, corner, null, dash),
        ...units.map(([x, y]) => poly(v, hexAt(x, y))),
        ...units.map(([x, y]) => disc(v, x, y, r)),
        ...[0, 60, 120, 180, 240, 300].map((a) => poly(v, home(a), 'hatch')),
        disc(v, 0, 0, 0.6),
        shape(`M${v.x(-6)} ${v.y(6)}A${v.d(8.5)} ${v.d(8.5)} 0 0 1 ${v.x(6)} ${v.y(6)}`, null, { 'marker-end': 'url(#arrow)' }),
        dim(v.x(0), v.y(0), v.x(polar(-60, corner)[0]), v.y(polar(-60, corner)[1]), ''),
        text(v.x(6), v.y(-5), '20.8 m'),
        scaleBar(v, 40, 500, 10),
        ref(40, 110, 90, v.x(units[7][0] - 2), v.y(units[7][1] + r)),
        ref(42, 620, 70, v.x(polar(60, faceR + 4.5)[0]), v.y(polar(60, faceR + 4.5)[1])),
        ref(44, 620, 460, v.x(0.6), v.y(-0.4)),
        ref(46, 110, 460, v.x(units[3][0] + 1), v.y(units[3][1] - 2)),
      ],
      legend: [[40, 'Starboost-X unit, 9 m hull (long axis = Z, into page)'], [42, 'Starhome, docked radially outward on a corner unit'], [44, 'Spin axis'], [46, 'Starexo frames meet flat to flat; no bars']],
      note: 'Ring, hull and frame sizes to scale; Starhome outline schematic',
    });
  }

  {
    const v = view(330, 190, 11);
    const r = D.moduleR;
    const inner = r * 1.3;
    const outer = inner + D.bermT;
    add('starfusion-plan', {
      title: 'FIG. 2 — Starfusion siting, surface plan view',
      height: 400,
      parts: [
        disc(v, 0, 0, outer, 'stipple'),
        disc(v, 0, 0, inner, null, white),
        hull(v, 0, 0, r, D.moduleWall),
        box(v, r, -1, outer - r + 1, 2, null, { ...white, ...dash }),
        arrow(v.x(outer + 1), v.y(0), v.x(outer + 9), v.y(0)),
        dim(v.x(-r), v.y(0), v.x(r), v.y(0), '9 m'),
        scaleBar(v, 40, 370, 5),
        ref(80, 80, 60, ...[v.x(polar(135, inner + 1)[0]), v.y(polar(135, inner + 1)[1])]),
        ref(82, 80, 220, v.x(-2.5), v.y(-2.5)),
        ref(84, 620, 100, v.x(outer - 0.5), v.y(1)),
      ],
      legend: [[80, 'Regolith berm, 2 m thick'], [82, 'Reactor module'], [84, 'Power and coolant tunnel, horizontal through berm']],
      note: 'Module and berm to scale; berm stand-off and tunnel width schematic',
    });
  }

  add('starmirror-crater', {
    title: 'FIG. 1 — Rim mirror and permanently shadowed crater, section',
    height: 330,
    parts: [
      shape('M40 120 H200 Q360 340 520 120 H680 V310 H40 Z', 'stipple'),
      shape('M300 224 Q360 252 420 224 Z', 'cross'),
      circle(90, 40, 18),
      arrow(112, 48, 176, 74),
      shape('M180 60 L204 104', null, { 'stroke-width': 6 }),
      line(192, 82, 184, 120),
      arrow(198, 92, 340, 224),
      ref(50, 120, 180, 190, 92),
      ref(52, 640, 90, 560, 120),
      ref(54, 500, 80, 390, 190),
      ref(56, 450, 290, 385, 232),
      ref(58, 50, 90, 80, 56),
    ],
    legend: [
      [50, 'Mirror on two-axis gimbal'], [52, 'Crater rim (in sunlight)'],
      [54, 'Crater interior (permanently shadowed)'], [56, 'Ice / volatiles'], [58, 'Sun'],
    ],
    note: 'Schematic — not to scale (the crater is kilometres across)',
  });
  {
    // Startower: five stages, schematic. Two rows of panels (a)-(c), (d)-(e).
    const H = 110;
    const ringH = 6;
    const ground = (cx, y) => [
      rect(cx - 110, y, 220, 36, 'stipple'),
      line(cx - 110, y, cx + 110, y, { 'stroke-width': 3 }),
    ];
    // One Startower with its base ring bottom at (cx, gy).
    const tower = (cx, gy, { legs = 'stowed', panels = 'stowed', engines = false } = {}) => {
      const top = gy - ringH - H;
      const mid = gy - ringH - H * 0.6;
      const out = [
        rect(cx - 14, gy - ringH, 28, ringH, 'hatch'),
        rect(cx - 2.5, top, 5, H, 'hatch'),
        circle(cx, top - 4, 6, 'cross'),
      ];
      if (engines) {
        out.push(...[-9, 0, 9].map((o) => shape(`M${cx + o - 3} ${gy} L${cx + o + 3} ${gy} L${cx + o + 5} ${gy + 9} L${cx + o - 5} ${gy + 9}Z`, 'hatch')));
      }
      if (legs === 'stowed') {
        out.push(...[-1, 1].map((s) => line(cx + s * 6, gy - ringH, cx + s * 6, gy - ringH - 36, { 'stroke-width': 3 })));
      } else {
        out.push(...[-1, 1].flatMap((s) => [
          line(cx + s * 12, gy - 3, cx + s * 62, gy + 24, { 'stroke-width': 5 }),
          shape(`M${cx + s * 62 - 3} ${gy + 22} L${cx + s * 66} ${gy + 34} L${cx + s * 62 + 3} ${gy + 26}Z`, 'hatch'),
        ]));
      }
      if (panels === 'stowed') {
        out.push(...[-1, 1].map((s) => rect(cx + s * 6 - 1.5, mid - 24, 3, 24, 'hatch')));
      } else {
        out.push(...[-1, 1].map((s) =>
          shape(`M${cx + s * 3} ${mid} L${cx + s * 50} ${mid - 8} L${cx + s * 50} ${mid + 14} L${cx + s * 3} ${mid + 14}Z`, 'hatch')));
      }
      return out;
    };
    const label = (cx, y, s) => text(cx, y, s, { 'font-weight': 'bold' });
    const [ax, bx, cx3] = [120, 360, 600];
    const gy1 = 205;
    const gy2 = 205 + 240;
    add('startower-sequence', {
      title: 'FIG. 1 — Startower mission sequence, launch to operational',
      height: 490,
      parts: [
        // (a) Launch: Tower in the fairing on the launch vehicle.
        label(ax, 28, '(a) LAUNCH'),
        ...tower(ax, gy1 - 14),
        shape(`M${ax - 28} ${gy1 - 14} V${gy1 - 14 - H - 24} Q${ax} ${gy1 - 14 - H - 46} ${ax + 28} ${gy1 - 14 - H - 24} V${gy1 - 14}`, null, dash),
        rect(ax - 28, gy1 - 14, 56, 40, 'cross'),
        arrow(ax + 44, gy1 + 10, ax + 44, gy1 - 50),
        ref(20, ax - 84, 110, ax - 3, 110),
        ref(22, ax - 84, gy1 - 30, ax - 14, gy1 - 16),
        ref(34, ax + 84, 80, ax + 28, 80),
        ref(36, ax + 84, gy1 + 24, ax + 28, gy1 + 16),
        // (b) Transit: riding the top ring of Starboost.
        label(bx, 28, '(b) TRANSIT'),
        ...tower(bx, gy1 - 14),
        rect(bx - 60, gy1 - 14, 120, 10, 'cross'),
        rect(bx - 40, gy1 - 4, 80, 40, 'hatch'),
        arrow(bx + 70, 120, bx + 108, 120),
        text(bx + 88, 110, 'to Moon', { 'font-size': 12 }),
        ref(32, bx - 84, gy1 + 10, bx - 50, gy1 - 8),
        // (c) Terminal descent: engines fire.
        label(cx3, 28, '(c) TERMINAL DESCENT'),
        ...tower(cx3, gy1 - 30, { engines: true }),
        ...[-9, 0, 9].map((o) => shape(`M${cx3 + o - 4} ${gy1 - 21} L${cx3 + o} ${gy1 - 4} L${cx3 + o + 4} ${gy1 - 21}`, null, dash)),
        ...ground(cx3, gy1 + 8),
        arrow(cx3 + 70, 110, cx3 + 70, 150),
        ref(24, cx3 - 84, gy1 - 20, cx3 - 11, gy1 - 26),
        // (d) Anchoring: six drill legs pivot out and down into regolith.
        label(240, 276, '(d) ANCHORING'),
        ...ground(240, gy2 + 2),
        ...tower(240, gy2, { legs: 'deployed' }),
        shape(`M${240 + 30} ${gy2 - 40} Q${240 + 60} ${gy2 - 20} ${240 + 70} ${gy2 + 4}`, null, { 'marker-end': 'url(#arrow)', 'stroke-width': 1 }),
        shape(`M${240 - 30} ${gy2 - 40} Q${240 - 60} ${gy2 - 20} ${240 - 70} ${gy2 + 4}`, null, { 'marker-end': 'url(#arrow)', 'stroke-width': 1 }),
        ref(26, 240 - 108, gy2 - 20, 240 - 50, gy2 + 14),
        ref(38, 240 + 100, gy2 - 34, 240 + 96, gy2 + 14),
        // (e) Operational: panels out, sheave ready for cable.
        label(480, 276, '(e) OPERATIONAL'),
        ...ground(480, gy2 + 2),
        ...tower(480, gy2, { legs: 'deployed', panels: 'deployed' }),
        line(480 + 6, gy2 - 6 - H - 4, 480 + 100, gy2 - 6 - H - 4, { ...dash, 'marker-end': 'url(#arrow)' }),
        ref(28, 480 - 100, gy2 - 6 - H * 0.6 - 50, 480 - 40, gy2 - 6 - H * 0.6 - 2),
        ref(30, 480 - 70, gy2 - 6 - H - 30, 480 - 6, gy2 - 6 - H - 6),
      ],
      legend: [
        ['(a)', 'Launch: rides as a standard payload on a launch vehicle to LEO'],
        ['(b)', 'Transit: rides the top ring of Starboost; no Tower propellant used'],
        ['(c)', 'Terminal descent: three methalox bells fire for precision touchdown'],
        ['(d)', 'Anchoring: six drill legs pivot out and down, 2–3 m into regolith'],
        ['(e)', 'Operational: solar panels deploy; sheave at crown ready for cable'],
        [20, 'Mast, about 50 m'], [22, 'Base ring, the lander base'], [24, 'Descent engine (three)'],
        [26, 'Drill leg (six)'], [28, 'Solar panel (two)'], [30, 'Cable sheave at crown'],
        [32, 'Top ring of Starboost'], [34, 'Payload fairing'], [36, 'Launch vehicle'], [38, 'Regolith'],
      ],
      note: 'Schematic — not to scale (mast about 50 m, base ring about 9 m)',
    });
  }
  {
    // Startrack: scissor lattice, side view. Bars B = 5.1 m, 16 cells; strut angle to the
    // track axis 85 deg folded, 8 deg open (startrack.jscad.js). Lengths to scale, heights x3.
    const B = 5.1;
    const N = 16;
    const k = 6.5;
    const ky = 3 * k;
    const x0 = 50;
    const lattice = (deg, cells, yb, xs = x0, extra = {}) => {
      const th = (deg * Math.PI) / 180;
      const w = B * Math.cos(th) * k;
      const h = B * Math.sin(th) * ky;
      const out = [
        line(xs, yb, xs + cells * w, yb, { 'stroke-width': 1.2, ...extra }),
        line(xs, yb - h, xs + cells * w, yb - h, { 'stroke-width': 4, ...extra }),
      ];
      for (let i = 0; i < cells; i++) {
        out.push(line(xs + i * w, yb, xs + (i + 1) * w, yb - h, { 'stroke-width': 0.7, ...extra }));
        out.push(line(xs + i * w, yb - h, xs + (i + 1) * w, yb, { 'stroke-width': 0.7, ...extra }));
      }
      return { out, len: cells * w, h };
    };
    const hOf = (deg) => B * Math.sin((deg * Math.PI) / 180) * ky;
    const degs = [85, 45, 8, 8];
    const base = [];
    let y = 20;
    degs.forEach((d, i) => { y += 34 + hOf(d); base[i] = y; y += 16; });
    const [a, b, c, d] = degs.map((deg, i) => lattice(deg, N, base[i]));
    const next = lattice(8, 4, base[3], x0 + d.len, dash);
    const pads = (row, yb) => [0, 4, 8, 12, 16].map((i) => rect(x0 + (row.len / 16) * i - 6, yb, 12, 5, 'hatch'));
    const ground = (yb) => line(10, yb + 5, 710, yb + 5, { 'stroke-width': 3 });
    const lab = (yb, h, t) => text(x0, yb - h - 10, t, { 'text-anchor': 'start', 'font-weight': 'bold' });
    const sb = base[3] + 40;
    add('startrack-deploy', {
      title: 'FIG. 1 — Startrack section, folded to welded in place',
      height: Math.ceil(sb + 20),
      parts: [
        lab(base[0], a.h, '(a) FOLDED'),
        ...a.out,
        lab(base[1], b.h, '(b) LATTICE OPENING'),
        ...b.out,
        rect(x0 - 24, base[1] - 16, 18, 16, 'hatch'),
        line(x0 - 6, base[1] - 4, x0 + b.len, base[1] - 4, dash),
        arrow(x0 + b.len + 8, base[1] - b.h / 2, x0 + b.len + 54, base[1] - b.h / 2),
        lab(base[2], c.h, '(c) LANDED ON FOOTPADS'),
        ...c.out,
        ...pads(c, base[2]),
        ground(base[2]),
        lab(base[3], d.h, '(d) WELDED TO THE NEXT SECTION'),
        ...d.out,
        ...next.out,
        ...pads(d, base[3]),
        ground(base[3]),
        circle(x0 + d.len, base[3] - d.h / 2, 7, 'cross'),
        line(40, sb, 40 + 10 * k, sb, { 'stroke-width': 4 }),
        line(40, sb - 7, 40, sb + 7),
        line(40 + 10 * k, sb - 7, 40 + 10 * k, sb + 7),
        text(40 + 5 * k, sb - 12, '10 m (length scale)'),
        ref(40, 150, base[0] - 36, x0 + 10, base[0] - 36),
        ref(42, 520, base[2] - 38, x0 + c.len * 0.6, base[2] - c.h),
        ref(44, 22, base[1] - 50, x0 - 15, base[1] - 10),
        ref(46, 500, base[2] + 30, x0 + c.len / 2 + 4, base[2] + 5),
        ref(48, 600, base[3] - 44, x0 + d.len + 4, base[3] - d.h / 2 - 4),
        ref(50, 690, base[3] + 30, x0 + d.len + 70, base[3] - 2),
      ],
      legend: [
        ['(a)', 'Folded: struts near upright, about 7 m long, fits the payload envelope'],
        ['(b)', 'Winches tension the cables; the lattice opens, rigid under cable tension'],
        ['(c)', 'Section lands in place after Starboost releases it at lunar approach'],
        ['(d)', 'Section welded to the adjacent section'],
        [40, 'Scissor lattice truss'], [42, 'Rail, 3 m gauge'], [44, 'Winch and tension cable'],
        [46, 'Footpad'], [48, 'Weld joint'], [50, 'Adjacent section (cut off)'],
      ],
      note: 'Lengths to scale (7 m folded, about 80 m open); heights drawn three times too tall',
    });
  }

  {
    // Startube mating: half-section above the tube axis, three stages stacked. Radii and the
    // 2.5 m stroke come from startube.jscad.js (collar OR = tube OR + 0.18, sleeve OR = tube OR
    // + 0.04 with a 0.07 wall, floating plate OR = collar OR + 0.06 and 0.08 thick, pins on
    // a 1.93 m circle, 0.26 m long, module wall 0.28 m thick). The ring clamp and the
    // annular seal are not modelled and are schematic.
    const bore = D.tubeOuterR - D.tubeWall;
    const collarOR = D.tubeOuterR + 0.18;
    const sleeveOR = D.tubeOuterR + 0.04;
    const plateOR = collarOR + 0.06;
    const plateT = 0.08;
    const pinLen = 0.26;
    const wallT = 0.28;
    const wallTop = 2.7;
    const wallX = D.collarStroke;
    const panel = (axisY, ext, clamp) => {
      const v = view(170, axisY, 50);
      const sleeveFrom = Math.max(ext - D.collarStroke, -D.collarLen);
      return {
        v,
        parts: [
          box(v, -2.5, bore, 2.5, D.tubeWall, 'hatch'),
          box(v, -D.collarLen, bore, D.collarLen, collarOR - bore, 'cross'),
          box(v, sleeveFrom, sleeveOR - 0.07, ext - sleeveFrom, 0.07, 'hatch'),
          box(v, ext - plateT, bore, plateT, plateOR - bore, 'hatch'),
          box(v, ext, D.pinCircleR - D.pinR, pinLen, 2 * D.pinR, 'hatch'),
          box(v, wallX, bore, wallT, wallTop - bore, 'hatch'),
          box(v, wallX, D.pinCircleR - D.pinR, wallT, 2 * D.pinR, null, dash),
          ...(clamp ? [box(v, wallX - 0.3, plateOR + 0.03, 0.6, 0.2, 'cross'), disc(v, wallX, bore + 0.03, 0.06, 'cross')] : []),
          line(v.x(-2.5), v.y(wallTop), v.x(-2.5), v.y(0), dash),
          line(v.x(-2.5), v.y(0), v.x(wallX + wallT), v.y(0), { 'stroke-width': 1, 'stroke-dasharray': '10 4 2 4' }),
          line(v.x(wallX), v.y(wallTop), v.x(wallX + wallT), v.y(wallTop), dash),
        ],
      };
    };
    const pa = panel(170, 0, false);
    const pb = panel(355, 1.6, false);
    const pc = panel(540, D.collarStroke, true);
    const lab = (v, t) => text(40, v.y(wallTop) - 8, t, { 'text-anchor': 'start', 'font-weight': 'bold' });
    add('startube-mating', {
      title: 'FIG. 2 — Startube auto-mate: landing, collar extension, mated',
      height: 585,
      parts: [
        lab(pa.v, '(a) LANDED'), ...pa.parts,
        dim(pa.v.x(0), pa.v.y(1.0), pa.v.x(wallX), pa.v.y(1.0), '2.5 m stroke'),
        ref(60, 480, 100, pa.v.x(-0.3), pa.v.y(collarOR - 0.05)),
        ref(66, 600, 100, pa.v.x(wallX + 0.2), pa.v.y(2.3)),
        lab(pb.v, '(b) COLLAR EXTENDS'), ...pb.parts,
        arrow(pb.v.x(0.3), pb.v.y(0.8), pb.v.x(1.1), pb.v.y(0.8)),
        ref(62, 480, 285, pb.v.x(0.8), pb.v.y(sleeveOR - 0.03)),
        ref(64, 600, 285, pb.v.x(1.7), pb.v.y(D.pinCircleR)),
        lab(pc.v, '(c) PINS SEATED, CLAMPED'), ...pc.parts,
        ref(68, 560, 470, pc.v.x(wallX), pc.v.y(plateOR + 0.13)),
        ref(70, 640, 530, pc.v.x(wallX), pc.v.y(bore + 0.03)),
      ],
      legend: [
        ['(a)', 'Stage 1: Startube lands; Stardozer nudges it within collar reach'],
        ['(b)', 'Stage 2: collar extends toward the module port face (about 50 mm/s)'],
        ['(c)', 'Stage 3: alignment pins seat, ring clamp engages; mechanical bond and pressure seal'],
        [60, 'Collar ring'], [62, 'Telescoping extension sleeve'], [64, 'Alignment pin (four)'],
        [66, 'Module port wall'], [68, 'Motorised ring clamp (schematic)'], [70, 'Annular seal (schematic)'],
      ],
      note: 'Half-section on the tube axis, to scale from the model (tube 3.7 m OD, 2.5 m stroke); clamp and seal schematic',
    });
  }

  {
    // Starpower: stowed (side view) beside deployed (top view). Hub 9 m, spokes 20 m (starpower.jscad.js).
    const hubR = D.moduleR;
    const vs = view(170, 300, 6);
    const spokeBase = 0.8;
    const hubTop = spokeBase + 5;
    const vt = view(520, 190, 5.5);
    const corner = (r, side, a) => {
      const [px, py] = polar(a, r);
      const [qx, qy] = polar(a + 90, side);
      return [vt.x(px + qx), vt.y(-(py + qy))];
    };
    const spokes = [0, 1, 2, 3, 4, 5].map((i) => {
      const a = i * 60;
      const pts = [corner(hubR, 1, a), corner(hubR + 20, 1, a), corner(hubR + 20, -1, a), corner(hubR, -1, a)];
      return shape(`M${pts.map(([x, y]) => `${x} ${y}`).join('L')}Z`, 'hatch');
    });
    const lab = (cx, t) => text(cx, 30, t, { 'font-weight': 'bold' });
    add('starpower-deploy', {
      title: 'FIG. 1 — Starpower array, stowed and deployed',
      height: 375,
      parts: [
        lab(170, '(a) STOWED, SIDE VIEW'),
        box(vs, -hubR * 1.05, 0, hubR * 2.1, spokeBase, 'hatch'),
        box(vs, -hubR, spokeBase, 2 * hubR, 5, null),
        ...[-4.2, -2.1, 2.1, 4.2].flatMap((x) => [
          line(vs.x(x), vs.y(hubTop), vs.x(x), vs.y(spokeBase + 20), { 'stroke-width': 4 }),
          line(vs.x(x), vs.y(spokeBase), vs.x(x), vs.y(hubTop), { ...dash, 'stroke-width': 2 }),
        ]),
        disc(vs, 0, spokeBase + 2.5, 0.8, 'cross'),
        line(10, vs.y(0), 330, vs.y(0), { 'stroke-width': 3 }),
        dim(vs.x(-hubR), vs.y(-3.4), vs.x(hubR), vs.y(-3.4), '9 m'),
        dim(vs.x(9), vs.y(spokeBase), vs.x(9), vs.y(spokeBase + 20), '20 m'),
        ref(80, 70, 190, vs.x(-4.2), vs.y(14)),
        ref(82, 70, 270, vs.x(-hubR), vs.y(3.5)),
        ref(84, 300, 250, vs.x(0.8), vs.y(spokeBase + 3)),
        lab(520, '(b) DEPLOYED, TOP VIEW'),
        ...spokes,
        disc(vt, 0, 0, hubR, 'hatch'),
        disc(vt, 0, 0, hubR - 0.6, null, white),
        disc(vt, 0, 0, 0.75, 'cross'),
        dim(vt.x(-hubR - 20), vt.y(-hubR - 24), vt.x(hubR + 20), vt.y(-hubR - 24), 'about 49 m across'),
        ref(86, 690, 80, ...corner(hubR + 14, 0, 60)),
        ref(88, 640, 300, vt.x(2.2), vt.y(-2.4)),
      ],
      legend: [
        ['(a)', 'Stowed: laser mast folded, solar spokes stowed against the hub'],
        ['(b)', 'Deployed: six spokes extend radially from the central hub mast'],
        [80, 'Solar spoke, folded vertically (six; four seen from the side)'], [82, 'Hub body, 9 m diameter, 5 m high'],
        [84, 'Laser mast, folded'], [86, 'Spoke with PV panels along its full length'], [88, 'Hub with laser mast at centre'],
      ],
      note: 'Hub and spokes to scale; the two views use different scales',
    });
  }

  {
    // Stargarden: stowed and deployed, side view, schematic (same 9 m x 18 m envelope).
    const v = view(180, 285, 11);
    const v2 = view(520, 285, 11);
    const r = D.moduleR;
    const top = 18;
    const lab = (cx, t) => text(cx, 30, t, { 'font-weight': 'bold' });
    const hullOf = (vv) => [
      box(vv, -r * 1.05, 0, r * 2.1, 0.8, 'hatch'),
      box(vv, -r, 0.8, r * 2, top - 0.8, null),
      box(vv, -r, 0.8, D.moduleWall, top - 0.8, 'hatch'),
      box(vv, r - D.moduleWall, 0.8, D.moduleWall, top - 0.8, 'hatch'),
      box(vv, -r + D.moduleWall, 0.8, D.gardenJacket, top - 0.8, 'water'),
      box(vv, r - D.moduleWall - D.gardenJacket, 0.8, D.gardenJacket, top - 0.8, 'water'),
    ];
    const zig = [];
    for (let i = 0; i < 6; i++) {
      const z = 2 + i * 2.6;
      zig.push(poly(v, [[-3, z], [3, z + 0.9], [-3, z + 1.8]], 'cross'));
    }
    add('stargarden-deploy', {
      title: 'FIG. 2 — Stargarden module, stowed and deployed',
      height: 335,
      parts: [
        lab(180, '(a) STOWED, SIDE VIEW'),
        ...hullOf(v),
        ...zig,
        line(10, v.y(0), 350, v.y(0), { 'stroke-width': 3 }),
        dim(v.x(-r - 1.5), v.y(0.8), v.x(-r - 1.5), v.y(top), '18 m'),
        ref(40, 330, 100, v.x(r - 0.07), v.y(15)),
        ref(42, 330, 190, v.x(r - 0.4), v.y(8)),
        ref(44, 330, 270, v.x(2.4), v.y(3.3)),
        lab(520, '(b) DEPLOYED, SIDE VIEW'),
        ...hullOf(v2),
        box(v2, -r + 0.55, 12, 2 * (r - 0.55), 0.2, 'hatch'),
        box(v2, -r + 0.55, 6.5, 2 * (r - 0.55), 0.2, 'hatch'),
        ...[-3, -1, 1, 3].map((x) => line(v2.x(x), v2.y(12), v2.x(x), v2.y(10.8), dash)),
        line(10, v2.y(0), 700, v2.y(0), { 'stroke-width': 3 }),
        ref(46, 690, 90, v2.x(0), v2.y(15)),
        ref(48, 690, 190, v2.x(2), v2.y(9.5)),
        ref(50, 690, 270, v2.x(2), v2.y(3.5)),
      ],
      legend: [
        ['(a)', 'Stowed: compact cylinder at the Starship payload diameter, grow sections folded'],
        ['(b)', 'Deployed: three tiers stacked inside the water jacket walls'],
        [40, 'Hull'], [42, 'Water jacket'], [44, 'Grow sections, folded'],
        [46, 'Upper grow tier (unlit)'], [48, 'Mid grow tier (lit)'], [50, 'Lower utility deck'],
      ],
      note: 'Schematic: 9 m diameter by 18 m high; the folded sections and tier heights are not to scale',
    });
  }
};
