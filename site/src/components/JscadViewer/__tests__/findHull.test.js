import { describe, expect, it } from 'vitest';
import jscad from '@jscad/modeling';
import { findHull } from '../findHull';

const { cylinder, cuboid } = jscad.primitives;
const { subtract } = jscad.booleans;
const { translate, rotateY } = jscad.transforms;
const polygons = (...geoms) => geoms.flatMap((g) => jscad.geometries.geom3.toPolygons(g));

const tube = (radius, height, z = height / 2) =>
  subtract(
    cylinder({ radius, height, segments: 32, center: [0, 0, z] }),
    cylinder({ radius: radius - 15, height: height + 1, segments: 32, center: [0, 0, z] }),
  );

describe('findHull', () => {
  it('measures the outer radius and height of an upright hull', () => {
    const hull = findHull(polygons(tube(450, 1800)));
    expect(hull.radius).toBeCloseTo(450, 0);
    expect(hull.z0).toBeCloseTo(0, 0);
    expect(hull.z1).toBeCloseTo(1800, 0);
    expect(hull.thetaLength).toBeCloseTo(Math.PI * 2);
  });

  it('ignores parts that stick out from the hull', () => {
    const boom = translate([1500, 0, 900], cuboid({ size: [2000, 20, 20] }));
    expect(findHull(polygons(tube(450, 1800), boom)).radius).toBeCloseTo(450, 0);
  });

  it('covers only the half that is left after a cutaway', () => {
    const mask = cuboid({ size: [1000, 500, 4000], center: [0, 250, 900] });
    const hull = findHull(polygons(subtract(tube(450, 1800), mask)));
    expect(hull.thetaLength).toBeGreaterThan(Math.PI * 0.9);
    expect(hull.thetaLength).toBeLessThan(Math.PI * 1.1);
    // centred on -Y, the side that was kept
    expect(Math.sin(hull.thetaStart + hull.thetaLength / 2)).toBeCloseTo(-1, 1);
  });

  it('does not run past a cut edge that falls just off a sector boundary', () => {
    const mask = cuboid({ size: [1000, 500, 4000], center: [0, 255, 900] });
    const hull = findHull(polygons(subtract(tube(450, 1800), mask)));
    expect(hull.thetaStart).toBeGreaterThan(Math.PI - 0.03);
    expect(hull.thetaStart + hull.thetaLength).toBeLessThan(Math.PI * 2 + 0.03);
  });

  it('finds nothing on a thin mast', () => {
    expect(findHull(polygons(tube(100, 4000)))).toBeNull();
  });

  it('finds nothing on a box or a horizontal tube', () => {
    expect(findHull(polygons(cuboid({ size: [900, 900, 900] })))).toBeNull();
    expect(findHull(polygons(rotateY(Math.PI / 2, tube(150, 2000, 0))))).toBeNull();
  });
});
