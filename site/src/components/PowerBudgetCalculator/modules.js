/**
 * Per-module electrical load, copied from each module page's power row.
 * __tests__/sync.test.js reads the pages and fails if a figure here differs
 * from the page, so this file cannot drift. Figures are kW. A range is
 * [low, high]. `standbyKw` equals `peakKw` when the page gives one number.
 * `tiers` replaces the figures for a module sold in sizes (Starmom).
 * `dedicated` marks a load the page says has its own array, not the base grid.
 */

export const GROUPS = ['Habitat', 'Life support', 'Power & ISRU', 'Work', 'Other'];

export const MODULES = [
  { slug: 'starspin', name: 'Starspin', group: 'Habitat', peakKw: 8, standbyKw: 8 },
  { slug: 'starcarousel', name: 'Starcarousel', group: 'Habitat', peakKw: 25, standbyKw: 25 },
  { slug: 'starcafe', name: 'Starcafe', group: 'Habitat', peakKw: 20, standbyKw: 8 },
  { slug: 'stargym', name: 'Stargym', group: 'Habitat', peakKw: 15, standbyKw: 15 },
  { slug: 'startheater', name: 'Startheater', group: 'Habitat', peakKw: 25, standbyKw: 8 },
  { slug: 'starcommons', name: 'Starcommons', group: 'Habitat', peakKw: 12, standbyKw: 3 },
  { slug: 'starcare', name: 'Starcare', group: 'Habitat', peakKw: 8, standbyKw: 8 },
  { slug: 'starwash', name: 'Starwash', group: 'Habitat', peakKw: 22, standbyKw: 5 },
  { slug: 'starschool', name: 'Starschool', group: 'Habitat', peakKw: 10, standbyKw: 5 },
  {
    slug: 'starmom',
    name: 'Starmom',
    group: 'Habitat',
    tiers: [
      { label: 'T1', kw: 3 },
      { label: 'T2', kw: 8 },
      { label: 'T3', kw: 20 },
      { label: 'N', kw: 35 },
    ],
  },
  { slug: 'staroffice', name: 'Staroffice', group: 'Habitat', peakKw: 30, standbyKw: 30 },

  {
    slug: 'starbano',
    name: 'Starbano',
    group: 'Life support',
    peakKw: [2, 5],
    standbyKw: [2, 5],
    note: 'Steady state once self-heating; startup draws about 10 kW for 20 minutes.',
  },
  { slug: 'starox', name: 'Starox', group: 'Life support', peakKw: 150, standbyKw: 150 },
  { slug: 'starwater', name: 'Starwater', group: 'Life support', peakKw: [5, 15], standbyKw: [5, 15] },

  { slug: 'starlox', name: 'Starlox', group: 'Power & ISRU', peakKw: 500, standbyKw: 500 },
  { slug: 'starmethane', name: 'Starmethane', group: 'Power & ISRU', peakKw: 200, standbyKw: 200 },
  { slug: 'starhelium', name: 'Starhelium', group: 'Power & ISRU', peakKw: [200, 500], standbyKw: [200, 500] },
  { slug: 'starcrete', name: 'Starcrete', group: 'Power & ISRU', peakKw: 40, standbyKw: 40 },
  { slug: 'starforge', name: 'Starforge', group: 'Power & ISRU', peakKw: [200, 500], standbyKw: [200, 500] },
  {
    slug: 'starcannon',
    name: 'Starcannon',
    group: 'Power & ISRU',
    peakKw: 500,
    standbyKw: 500,
    dedicated: true,
  },

  { slug: 'starlab', name: 'Starlab', group: 'Work', peakKw: 30, standbyKw: 30 },
  { slug: 'starworkshop', name: 'Starworkshop', group: 'Work', peakKw: 25, standbyKw: 25 },
  { slug: 'starmail', name: 'Starmail', group: 'Work', peakKw: [5, 10], standbyKw: [5, 10] },
  { slug: 'stardata', name: 'Stardata', group: 'Work', peakKw: [15, 30], standbyKw: [15, 30] },
  { slug: 'starstudio', name: 'Starstudio', group: 'Work', peakKw: 18, standbyKw: 5 },
  { slug: 'stargarage', name: 'Stargarage', group: 'Work', peakKw: 30, standbyKw: 30 },
  { slug: 'stargov', name: 'Stargov', group: 'Work', peakKw: 6, standbyKw: 6 },
  { slug: 'starvault', name: 'Starvault', group: 'Work', peakKw: 500, standbyKw: 500, dedicated: true },

  { slug: 'starhospital', name: 'Starhospital', group: 'Other', peakKw: 35, standbyKw: 12 },
  { slug: 'startriage', name: 'Startriage', group: 'Other', peakKw: 15, standbyKw: 6 },
  { slug: 'starmorgue', name: 'Starmorgue', group: 'Other', peakKw: 5, standbyKw: 3 },
  { slug: 'starmind', name: 'Starmind', group: 'Other', peakKw: 8, standbyKw: 4 },
  { slug: 'starguard', name: 'Starguard', group: 'Other', peakKw: [5, 10], standbyKw: [5, 10] },
  { slug: 'starbay', name: 'Starbay', group: 'Other', peakKw: 10, standbyKw: 10 },
];

const SUPPLY = 'Supply power rather than draw it';
const NO_FIGURE = 'The page gives no power figure';

/** Modules left out of the checklist; the reason is shown under the list. */
export const EXCLUDED = [
  { slug: 'starhome', reason: NO_FIGURE },
  { slug: 'starburrow', reason: 'The page names the base grid as its source but gives no figure' },
  { slug: 'startube', reason: NO_FIGURE },
  { slug: 'startent', reason: NO_FIGURE },
  { slug: 'starevac', reason: NO_FIGURE },
  { slug: 'startruck', reason: NO_FIGURE },
  { slug: 'starhopper', reason: NO_FIGURE },
  { slug: 'stargarden', reason: NO_FIGURE },
  { slug: 'starpower', reason: SUPPLY },
  { slug: 'starfusion', reason: SUPPLY },
  { slug: 'starheater', reason: SUPPLY },
  { slug: 'starpotash', reason: NO_FIGURE },
  { slug: 'starmirror', reason: NO_FIGURE },
  { slug: 'starboost', reason: NO_FIGURE },
  { slug: 'starnose', reason: NO_FIGURE },
  { slug: 'startower', reason: NO_FIGURE },
  { slug: 'stardozer', reason: NO_FIGURE },
  { slug: 'stardig', reason: NO_FIGURE },
  { slug: 'starpiles', reason: NO_FIGURE },
  { slug: 'starscrew', reason: NO_FIGURE },
  { slug: 'startrack', reason: NO_FIGURE },
  { slug: 'starquiver', reason: 'The page states no power requirement (passive cargo)' },
];
