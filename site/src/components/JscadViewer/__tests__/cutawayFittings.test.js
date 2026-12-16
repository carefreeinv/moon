/**
 * Nothing may be left hanging outside the hull on the half a cutaway removes.
 */
import { createRequire } from 'module';
import path from 'path';

const require = createRequire(import.meta.url);
const jscad = require('@jscad/modeling');
const models = path.join(__dirname, '../../../../static/models');
const fs = require('fs');

function load(name) {
  const module = { exports: {} };
  const req = (id) => (id === 'starlib' ? load('starlib') : jscad);
  // eslint-disable-next-line no-new-func
  new Function('require', 'module', 'exports', fs.readFileSync(path.join(models, `${name}.jscad.js`), 'utf8'))(
    req, module, module.exports,
  );
  return module.exports;
}

const HULL_RADIUS = 450;
const floating = ([x, y, z]) => y > 5 && Math.hypot(x, y) > HULL_RADIUS + 1 && z > 100 && z < 1800;

describe('cutaway interiors', () => {
  it.each(['starbano', 'starcafe', 'starcare', 'stardata', 'stargarden', 'stargym', 'starhospital', 'starlab', 'staroffice', 'starstudio', 'startheater', 'starwash', 'starworkshop'])('%s has no fittings left on the removed half', (slug) => {
    const solids = [load(slug).main({ mode: 'interior' })].flat(Infinity).filter(Boolean);
    const loose = solids
      .flatMap((g) => jscad.geometries.geom3.toPolygons(g))
      .filter((p) => p.vertices.every(floating));
    expect(loose).toHaveLength(0);
  }, 30000);
});
