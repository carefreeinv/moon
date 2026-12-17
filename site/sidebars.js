const { modules } = require('./data/modules');

const byId = new Map(modules.map((m) => [m.id, m]));

/**
 * Sidebar entry for a module, from site/data/modules.js: the label defaults to
 * the module title and the filter tags always come from the manifest.
 * A module page lives at docs/modules/<id> unless the manifest gives a docId.
 */
function mod(id, { label } = {}) {
  const m = byId.get(id);
  if (!m) throw new Error(`sidebars.js: no module '${id}' in site/data/modules.js`);
  return {
    type: 'doc',
    id: m.docId ?? `modules/${id}`,
    label: label ?? m.title,
    customProps: { tags: m.tags },
  };
}

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  mainSidebar: [
    {
      type: 'doc',
      id: 'intro',
      label: 'Welcome to Luna Base Alpha',
    },
    {
      type: 'doc',
      id: 'mission-plan',
      label: 'Mission Plan',
    },

    // ── HABITAT ───────────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Habitat & Shelter',
      collapsed: true,
      items: [
        mod('starhome'),
        mod('starburrow'),
        mod('startube'),
        mod('startent'),
        mod('starspin'),
        mod('starcarousel'),
      ],
    },

    // ── DAILY LIFE ────────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Daily Life',
      collapsed: true,
      items: [
        mod('starcafe'),
        mod('stargym'),
        mod('startheater'),
        mod('starcommons'),
        mod('starstudio'),
        mod('starschool'),
        mod('starcare'),
        mod('starbano'),
        mod('starwash'),
      ],
    },

    // ── HEALTH & SAFETY ───────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Health & Safety',
      collapsed: true,
      items: [
        mod('starhospital'),
        mod('startriage'),
        mod('starmind'),
        mod('starmorgue'),
        mod('starmom'),
        mod('starevac'),
        mod('starguard'),
      ],
    },

    // ── MOBILITY ──────────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Getting Around',
      collapsed: true,
      items: [
        mod('startruck'),
        mod('starhopper'),
        mod('starbay', { label: 'Starbay (Airlock)' }),
        mod('stargarage'),
      ],
    },

    // ── WORK ──────────────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Work & Operations',
      collapsed: true,
      items: [
        mod('staroffice'),
        mod('starlab'),
        mod('starworkshop'),
        mod('starmail'),
        mod('stardata'),
        mod('starvault'),
      ],
    },

    // ── LIFE SUPPORT ──────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Life Support',
      collapsed: true,
      items: [
        mod('starox'),
        mod('starwater'),
        mod('stargarden'),
      ],
    },

    // ── POWER ─────────────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Power & Heat',
      collapsed: true,
      items: [
        mod('starpower'),
        mod('starfusion'),
        mod('starheater'),
      ],
    },

    // ── ISRU ──────────────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'ISRU & Production',
      collapsed: true,
      items: [
        mod('starlox'),
        mod('starmethane'),
        mod('starhelium'),
        mod('starcrete'),
        mod('starpotash'),
        mod('starmirror'),
        mod('starforge'),
        mod('starcannon'),
      ],
    },

    // ── CONSTRUCTION ──────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Construction & Site',
      collapsed: true,
      items: [
        mod('starboost'),
        mod('starnose'),
        mod('startower'),
        { type: 'doc', id: 'transit',   label: 'Transit System',  customProps: { tags: ['deployment', 'mobility'] } },
        { type: 'doc', id: 'starexo',   label: 'Starexo (docking frame)', customProps: { tags: ['deployment'] } },
        mod('stardozer'),
        mod('stardig'),
        mod('starpiles'),
        mod('starscrew'),
        mod('startrack'),
        mod('starquiver'),
      ],
    },

    // ── LOW LUNAR ORBIT ───────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Low Lunar Orbit',
      collapsed: true,
      items: [
        { type: 'doc', id: 'pinwheel', label: 'Pinwheel LLO Station' },
      ],
    },

    // ── GOVERNANCE & SETTLEMENT ───────────────────────────────────────────────
    {
      type: 'category',
      label: 'Governance',
      collapsed: true,
      items: [
        mod('stargov'),
      ],
    },

    // ── META ──────────────────────────────────────────────────────────────────
    { type: 'doc', id: 'modules/index', label: 'Module Catalog' },
    { type: 'doc', id: 'game',          label: 'The Game' },
    { type: 'doc', id: 'contributing',  label: 'Contributing' },
  ],
};

module.exports = sidebars;
