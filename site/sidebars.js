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
        { type: 'doc', id: 'modules/starhome',   label: 'Starhome',   customProps: { tags: ['habitat'] } },
        { type: 'doc', id: 'modules/starburrow', label: 'Starburrow', customProps: { tags: ['habitat'] } },
        { type: 'doc', id: 'modules/startube',   label: 'Startube',   customProps: { tags: ['habitat'] } },
        { type: 'doc', id: 'modules/startent',      label: 'Startent',      customProps: { tags: ['habitat', 'health-safety'] } },
        { type: 'doc', id: 'modules/starspin',       label: 'Starspin',      customProps: { tags: ['habitat', 'health-safety'] } },
        { type: 'doc', id: 'modules/starcarousel',   label: 'Starcarousel',  customProps: { tags: ['habitat', 'health-safety'] } },
      ],
    },

    // ── DAILY LIFE ────────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Daily Life',
      collapsed: true,
      items: [
        { type: 'doc', id: 'modules/starcafe',    label: 'Starcafe',    customProps: { tags: ['daily-life'] } },
        { type: 'doc', id: 'modules/stargym',     label: 'Stargym',     customProps: { tags: ['daily-life', 'health-safety'] } },
        { type: 'doc', id: 'modules/startheater', label: 'Startheater', customProps: { tags: ['daily-life'] } },
        { type: 'doc', id: 'modules/starcommons', label: 'Starcommons', customProps: { tags: ['daily-life'] } },
        { type: 'doc', id: 'modules/starstudio',  label: 'Starstudio',  customProps: { tags: ['daily-life'] } },
        { type: 'doc', id: 'modules/starschool',  label: 'Starschool',  customProps: { tags: ['daily-life', 'habitat'] } },
        { type: 'doc', id: 'modules/starcare',    label: 'Starcare',    customProps: { tags: ['daily-life'] } },
        { type: 'doc', id: 'modules/starbano',    label: 'Starbano',    customProps: { tags: ['daily-life', 'life-support'] } },
        { type: 'doc', id: 'modules/starwash',    label: 'Starwash',    customProps: { tags: ['daily-life', 'life-support'] } },
      ],
    },

    // ── HEALTH & SAFETY ───────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Health & Safety',
      collapsed: true,
      items: [
        { type: 'doc', id: 'modules/starhospital', label: 'Starhospital', customProps: { tags: ['health-safety'] } },
        { type: 'doc', id: 'modules/startriage',   label: 'Startriage',   customProps: { tags: ['health-safety'] } },
        { type: 'doc', id: 'modules/starmind',     label: 'Starmind',     customProps: { tags: ['health-safety', 'daily-life'] } },
        { type: 'doc', id: 'modules/starmorgue',   label: 'Starmorgue',   customProps: { tags: ['health-safety'] } },
        { type: 'doc', id: 'modules/starmom',       label: 'Starmom',      customProps: { tags: ['health-safety', 'habitat'] } },
        { type: 'doc', id: 'modules/starevac',     label: 'Starevac',     customProps: { tags: ['health-safety'] } },
        { type: 'doc', id: 'modules/starguard',    label: 'Starguard',    customProps: { tags: ['health-safety'] } },
      ],
    },

    // ── MOBILITY ──────────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Getting Around',
      collapsed: true,
      items: [
        { type: 'doc', id: 'modules/startruck',  label: 'Startruck',        customProps: { tags: ['mobility'] } },
        { type: 'doc', id: 'modules/starhopper', label: 'Starhopper',       customProps: { tags: ['mobility'] } },
        { type: 'doc', id: 'modules/starbay',    label: 'Starbay (Airlock)', customProps: { tags: ['mobility'] } },
        { type: 'doc', id: 'modules/stargarage', label: 'Stargarage',       customProps: { tags: ['mobility', 'work'] } },
      ],
    },

    // ── WORK ──────────────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Work & Operations',
      collapsed: true,
      items: [
        { type: 'doc', id: 'modules/staroffice',   label: 'Staroffice',   customProps: { tags: ['work'] } },
        { type: 'doc', id: 'modules/starlab',      label: 'Starlab',      customProps: { tags: ['work'] } },
        { type: 'doc', id: 'modules/starworkshop', label: 'Starworkshop', customProps: { tags: ['work'] } },
        { type: 'doc', id: 'modules/starmail',     label: 'Starmail',     customProps: { tags: ['work'] } },
        { type: 'doc', id: 'modules/stardata',     label: 'Stardata',     customProps: { tags: ['work'] } },
        { type: 'doc', id: 'modules/starvault',    label: 'Starvault',    customProps: { tags: ['work', 'commercial'] } },
      ],
    },

    // ── LIFE SUPPORT ──────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Life Support',
      collapsed: true,
      items: [
        { type: 'doc', id: 'modules/starox',     label: 'Starox',     customProps: { tags: ['life-support'] } },
        { type: 'doc', id: 'modules/starwater',  label: 'Starwater',  customProps: { tags: ['life-support'] } },
        { type: 'doc', id: 'modules/stargarden', label: 'Stargarden', customProps: { tags: ['life-support'] } },
      ],
    },

    // ── POWER ─────────────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Power & Heat',
      collapsed: true,
      items: [
        { type: 'doc', id: 'modules/starpower',  label: 'Starpower',  customProps: { tags: ['power'] } },
        { type: 'doc', id: 'modules/starfusion', label: 'Starfusion', customProps: { tags: ['power'] } },
        { type: 'doc', id: 'modules/starheater', label: 'Starheater', customProps: { tags: ['power'] } },
      ],
    },

    // ── ISRU ──────────────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'ISRU & Production',
      collapsed: true,
      items: [
        { type: 'doc', id: 'modules/starlox',     label: 'Starlox',     customProps: { tags: ['isru'] } },
        { type: 'doc', id: 'modules/starmethane', label: 'Starmethane', customProps: { tags: ['isru'] } },
        { type: 'doc', id: 'modules/starhelium',  label: 'Starhelium',  customProps: { tags: ['isru'] } },
        { type: 'doc', id: 'modules/starcrete',   label: 'Starcrete',   customProps: { tags: ['isru', 'construction'] } },
        { type: 'doc', id: 'modules/starpotash',  label: 'Starpotash',  customProps: { tags: ['isru'] } },
        { type: 'doc', id: 'modules/starmirror',  label: 'Starmirror',  customProps: { tags: ['isru'] } },
        { type: 'doc', id: 'modules/starforge',   label: 'Starforge',   customProps: { tags: ['isru', 'construction'] } },
        { type: 'doc', id: 'modules/starcannon',  label: 'Starcannon',  customProps: { tags: ['isru'] } },
      ],
    },

    // ── CONSTRUCTION ──────────────────────────────────────────────────────────
    {
      type: 'category',
      label: 'Construction & Site',
      collapsed: true,
      items: [
        { type: 'doc', id: 'starboost', label: 'Starboost',       customProps: { tags: ['deployment'] } },
        { type: 'doc', id: 'modules/starnose', label: 'StarNose', customProps: { tags: ['deployment'] } },
        { type: 'doc', id: 'modules/startower', label: 'Startower', customProps: { tags: ['deployment'] } },
        { type: 'doc', id: 'transit',   label: 'Transit System',  customProps: { tags: ['deployment', 'mobility'] } },
        { type: 'doc', id: 'modules/stardozer',  label: 'Stardozer',  customProps: { tags: ['construction'] } },
        { type: 'doc', id: 'modules/stardig',    label: 'Stardig',    customProps: { tags: ['construction'] } },
        { type: 'doc', id: 'modules/starpiles',  label: 'Starpiles',  customProps: { tags: ['construction'] } },
        { type: 'doc', id: 'modules/starscrew',  label: 'Starscrew',  customProps: { tags: ['construction'] } },
        { type: 'doc', id: 'modules/startrack',  label: 'Startrack',  customProps: { tags: ['construction', 'mobility'] } },
        { type: 'doc', id: 'modules/starquiver', label: 'Starquiver', customProps: { tags: ['construction'] } },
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
        { type: 'doc', id: 'modules/stargov', label: 'Stargov', customProps: { tags: ['governance'] } },
      ],
    },

    // ── META ──────────────────────────────────────────────────────────────────
    { type: 'doc', id: 'modules/index', label: 'Module Catalog' },
    { type: 'doc', id: 'game',          label: 'The Game' },
    { type: 'doc', id: 'contributing',  label: 'Contributing' },
  ],
};

module.exports = sidebars;
