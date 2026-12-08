/**
 * Module metadata manifest — single source of truth for all deployed modules.
 * Modules are organized by class and shared infrastructure component.
 *
 * This JSON can be used to:
 * - Generate sidebar entries (reduce manual curation drift)
 * - Power the module catalog grid filtering
 * - Enable tooling to validate interface specs
 * - Track deployment status and compatibility
 */

module.exports = {
  modules: [
    // ── Habitat & Shelter ─────────────────────────────────────────────────
    {
      id: 'starhome',
      title: 'Starhome',
      class: 'Habitat',
      purpose: 'Crew habitat module',
      tags: ['habitat', 'core'],
      description: 'Upper-stage habitat shell; lands with a detachable reusable nose cone',
    },
    {
      id: 'starburrow',
      title: 'Starburrow',
      class: 'Infrastructure / Subterranean Hub',
      purpose: 'Pressurised hub buried vertically in a Stardig-excavated pit',
      tags: ['habitat', 'infrastructure'],
      description: 'Underground habitat hub for radiation and thermal shielding',
    },
    {
      id: 'startube',
      title: 'Startube',
      class: 'Infrastructure / Tunnel',
      purpose: 'Pressurised inter-module corridor',
      tags: ['infrastructure', 'connectivity'],
      description: 'Flexible or rigid connecting tube between modules',
    },
    {
      id: 'startent',
      title: 'Startent',
      class: 'Habitat',
      purpose: '1–6 tower anti-radiation tent with double-wall water shielding',
      tags: ['habitat', 'health-safety'],
      description: 'Above-ground inflatable radiation shield structure, temporary or permanent',
    },
    {
      id: 'starspin',
      title: 'Starspin',
      class: 'Habitat / Centrifuge',
      purpose: 'Ground-based rotating arm centrifuge — 4 sleeping pods at 47 m radius deliver 1G during overnight rest',
      tags: ['habitat', 'health-safety'],
      description: 'Deployable centrifuge habitat providing 1G sleeping environment for up to 8 crew',
    },
    {
      id: 'starcarousel',
      title: 'Starcarousel',
      class: 'Habitat / Centrifuge',
      purpose: 'Tower-mounted swing-ride centrifuge — rotating crown with 47 m arms and gondola habitats delivering 1G for 16 crew',
      tags: ['habitat', 'health-safety'],
      description: 'Large-scale tower centrifuge providing communal 1G living and dining space',
    },

    // ── Daily Life ────────────────────────────────────────────────────────
    {
      id: 'starcafe',
      title: 'Starcafe',
      class: 'Habitat / Life Support',
      purpose: 'Full galley, communal dining room, cold storage, and coffee bar',
      tags: ['daily-life', 'life-support'],
      description: 'Central food preparation and crew gathering space',
    },
    {
      id: 'stargym',
      title: 'Stargym',
      class: 'Habitat / Fitness',
      purpose: 'Fitness facility with centrifuge track, resistance machines, and therapy',
      tags: ['daily-life', 'health-safety'],
      description: 'Physical fitness and health maintenance module',
    },
    {
      id: 'startheater',
      title: 'Startheater',
      class: 'Habitat / Life Support',
      purpose: 'Recreation and entertainment venue for crew morale',
      tags: ['daily-life'],
      description: 'Cinema and cultural event space',
    },
    {
      id: 'starcommons',
      title: 'Starcommons',
      class: 'Habitat / Community',
      purpose: 'Multipurpose community gathering hall — interfaith services, town halls, memorials, large-format entertainment; capacity 60 seated',
      tags: ['daily-life'],
      description: 'The only space where the whole crew assembles; no fixed function or faith tradition',
    },
    {
      id: 'starstudio',
      title: 'Starstudio',
      class: 'Habitat / Life Support',
      purpose: 'Creative workspace for art, music, and media production',
      tags: ['daily-life'],
      description: 'Artist and media production studio',
    },
    {
      id: 'starcare',
      title: 'Starcare',
      class: 'Habitat / Personal Care',
      purpose: 'Barbershop, dental hygiene suite, nail care, and social function',
      tags: ['daily-life', 'health-safety'],
      description: 'Personal hygiene and grooming facilities',
    },
    {
      id: 'starbano',
      title: 'Starbano',
      class: 'Life Support / ISRU',
      purpose: 'Pressurised restroom; pyrolysis reactor converts waste to useful outputs',
      tags: ['daily-life', 'life-support', 'isru'],
      description: 'Toilet, washing, and waste processing module',
    },
    {
      id: 'starwash',
      title: 'Starwash',
      class: 'Life Support',
      purpose: 'Laundry, dishwashing, water reclamation, and grey-water processing',
      tags: ['daily-life', 'life-support'],
      description: 'Cleaning and water recycling facility',
    },

    // ── Health & Safety ───────────────────────────────────────────────────
    {
      id: 'starhospital',
      title: 'Starhospital',
      class: 'Medical',
      purpose: 'Surgical suite, trauma bay, imaging, inpatient ward, and telemedicine',
      tags: ['health-safety'],
      description: 'Complete medical and surgical facility',
    },
    {
      id: 'startriage',
      title: 'Startriage',
      class: 'Medical / Emergency',
      purpose: 'Standalone emergency trauma bay and surgical suite — deploys before Starhospital; serves as emergency intake once both modules are connected',
      tags: ['health-safety'],
      description: 'First on-site emergency medical response: two trauma bays and one operating suite',
    },
    {
      id: 'starmorgue',
      title: 'Starmorgue',
      class: 'Medical / Civil',
      purpose: 'Dignified remains management, forensic examination, and repatriation coordination',
      tags: ['health-safety'],
      description: 'Cold storage, forensic examination, civil death registry, and repatriation pathway',
    },
    {
      id: 'starmind',
      title: 'Starmind',
      class: 'Medical / Psychological',
      purpose: 'Psychological health: private counselling, biometric wellness monitoring, psychiatric medication, and Earth-linked telepsychiatry',
      tags: ['health-safety', 'daily-life'],
      description: 'Structured mental wellness infrastructure for isolated long-duration crews',
    },
    {
      id: 'starmom',
      title: 'Starmom',
      class: 'Medical / Habitat',
      purpose: 'Progressive prenatal and maternity infrastructure from surface T1 suite to orbital T3 delivery and Starmom N pediatric centre',
      tags: ['health-safety', 'habitat'],
      description: 'Four-tier maternity module: surface first-trimester care through orbital delivery and neonatal facility',
    },
    {
      id: 'starevac',
      title: 'Starevac',
      class: 'Safety / Emergency Evacuation',
      purpose: 'Standby post housing one 4-person Earth-return capsule, launch-ready',
      tags: ['health-safety'],
      description: 'Emergency evacuation capsule and staging facility',
    },
    {
      id: 'starguard',
      title: 'Starguard',
      class: 'Security / Safety',
      purpose: 'Perimeter sensors, EVA tracking, and emergency response coordination',
      tags: ['health-safety', 'work'],
      description: 'Security operations center',
    },
    {
      id: 'starschool',
      title: 'Starschool',
      class: 'Habitat / Education',
      
      tags: ['daily-life', 'habitat'],
      
    },

    // ── Mobility ──────────────────────────────────────────────────────────
    {
      id: 'startruck',
      title: 'Startruck',
      class: 'Mobility / Intra-Base',
      purpose: 'Self-driving cart train for intra-base crew and cargo movement',
      tags: ['mobility'],
      description: 'Internal transport and logistics vehicle',
    },
    {
      id: 'starhopper',
      title: 'Starhopper',
      class: 'Mobility',
      purpose: 'Sub-orbital hopper for long-distance lunar surface traversal',
      tags: ['mobility'],
      description: 'Long-range pressurised rover or hopper vehicle',
    },
    {
      id: 'starbay',
      title: 'Starbay',
      class: 'Infrastructure / Airlock',
      purpose: 'Primary airlock and EVA operations hub',
      tags: ['mobility', 'infrastructure'],
      description: 'Depressurisation chamber and EVA staging area',
    },
    {
      id: 'stargarage',
      title: 'Stargarage',
      class: 'Infrastructure / Garage',
      purpose: 'Pressurised rover, drone, and EVA suit maintenance bay',
      tags: ['mobility', 'work'],
      description: 'Vehicle and equipment service facility',
    },

    // ── Work & Operations ────────────────────────────────────────────────
    {
      id: 'staroffice',
      title: 'Staroffice',
      class: 'Habitat / Operations',
      purpose: 'Command, coordination, and professional workspace module',
      tags: ['work'],
      description: 'Command center and administrative hub',
    },
    {
      id: 'starlab',
      title: 'Starlab',
      class: 'Infrastructure / Research',
      purpose: 'Scientific laboratory for materials, geology, and life sciences research',
      tags: ['work'],
      description: 'Research and experimentation facility',
    },
    {
      id: 'starworkshop',
      title: 'Starworkshop',
      class: 'Infrastructure / Workshop',
      purpose: 'Clean pressurised fabrication workshop',
      tags: ['work'],
      description: 'Manufacturing and fabrication facility',
    },
    {
      id: 'starmail',
      title: 'Starmail',
      class: 'Logistics / Shipping Operations',
      purpose: 'Cargo receiving, inventory management, and logistics coordination hub',
      tags: ['work'],
      description: 'Logistics and supply chain operations',
    },
    {
      id: 'stardata',
      title: 'Stardata',
      class: 'Infrastructure / IT',
      purpose: 'Pressurised compute, storage, and comms node',
      tags: ['work'],
      description: 'Computing, communications, and data center',
    },
    {
      id: 'starvault',
      title: 'Starvault',
      class: 'Commercial Infrastructure',
      purpose: 'Commercial lunar data center campus at permanently illuminated polar ridge',
      tags: ['work', 'commercial'],
      description: 'Off-planet colocation, deep archive, and disaster recovery',
    },

    // ── Life Support ──────────────────────────────────────────────────────
    {
      id: 'starox',
      title: 'Starox',
      class: 'Life Support / ISRU',
      purpose: 'Water electrolysis and oxygen-hydrogen gas separation module',
      tags: ['life-support'],
      description: 'Atmospheric oxygen generation',
    },
    {
      id: 'starwater',
      title: 'Starwater',
      class: 'Life Support / Water',
      purpose: 'Base-wide water monitoring, filtration, and quality assurance',
      tags: ['life-support'],
      description: 'Water processing and quality control',
    },
    {
      id: 'stargarden',
      title: 'Stargarden',
      class: 'Life Support',
      purpose: 'Pressurised greenhouse with water-shell shielding and hydroponics',
      tags: ['life-support'],
      description: 'Food production greenhouse',
    },

    // ── Power & Heat ──────────────────────────────────────────────────────
    {
      id: 'starpower',
      title: 'Starpower',
      class: 'Power / Defence',
      purpose: 'Hub-and-spokes solar array with high-power laser tower',
      tags: ['power'],
      description: 'Primary solar power generation array',
    },
    {
      id: 'starfusion',
      title: 'Starfusion',
      class: 'Power (Experimental)',
      purpose: 'Compact ³He + D fusion reactor with direct charged-particle conversion',
      tags: ['power'],
      description: 'Experimental fusion power generation',
    },
    {
      id: 'starheater',
      title: 'Starheater',
      class: 'Utility',
      purpose: 'Nuclear heating stage; distributes hot water to nearby modules',
      tags: ['power'],
      description: 'Thermal management and heating system',
    },

    // ── ISRU & Production ────────────────────────────────────────────────
    {
      id: 'starlox',
      title: 'Starlox',
      class: 'ISRU / Propellant',
      purpose: 'Electrolyses polar water ice to produce LOX for propellant',
      tags: ['isru'],
      description: 'Liquid oxygen production plant',
    },
    {
      id: 'starmethane',
      title: 'Starmethane',
      class: 'ISRU / Propellant',
      purpose: 'Sabatier reactor synthesises liquid methane from CO₂ and H₂',
      tags: ['isru'],
      description: 'Propellant synthesis facility',
    },
    {
      id: 'starhelium',
      title: 'Starhelium',
      class: 'ISRU / Mining',
      purpose: 'Mobile He-3 extraction vehicle for solar-wind-implanted regolith',
      tags: ['isru'],
      description: 'Helium-3 extraction and processing',
    },
    {
      id: 'starcrete',
      title: 'Starcrete',
      class: 'Construction / ISRU',
      purpose: 'Geopolymer concrete plant from milled regolith and KOH solution',
      tags: ['isru', 'construction'],
      description: 'Construction materials production',
    },
    {
      id: 'starpotash',
      title: 'Starpotash',
      class: 'Chemical Production',
      purpose: 'Extracts potassium carbonate and KOH from char ash and crop residue',
      tags: ['isru'],
      description: 'Chemical extraction and processing',
    },
    {
      id: 'starmirror',
      title: 'Starmirror',
      class: 'ISRU / Lighting',
      purpose: 'Deployable crater-rim mirror for sunlight redirection or ice extraction',
      tags: ['isru'],
      description: 'Solar concentrator or ice extraction equipment',
    },
    {
      id: 'starforge',
      title: 'Starforge',
      class: 'ISRU / Industrial Manufacturing',
      purpose: 'Foundry and rolling mill; converts ISRU aluminum and iron byproducts into structural sections',
      tags: ['isru', 'construction'],
      description: 'Industrial metal smelting and structural product fabrication',
    },
    {
      id: 'starcannon',
      title: 'Starcannon',
      class: 'ISRU / Export Infrastructure',
      purpose: 'Electromagnetic mass driver; launches bare ice blocks to Pinwheel LLO without propellant',
      tags: ['isru'],
      description: 'Solar-powered linear accelerator for bulk water ice export',
    },

    // ── Construction & Site ───────────────────────────────────────────────
    {
      id: 'starboost',
      title: 'Starboost',
      class: 'Infrastructure / Launch',
      purpose: 'Reusable Earth–Moon transfer bus. Delivers modules to lunar approach and free-returns to LEO.',
      tags: ['deployment', 'infrastructure'],
      description: 'Primary delivery vehicle and orbital stage',
    },
    {
      id: 'starnose',
      title: 'StarNose',
      class: 'Deployment',
      purpose: 'Autonomous powered descent system for module landing',
      tags: ['deployment'],
      description: 'Powered descent and landing guidance',
    },
    {
      id: 'startower',
      title: 'Startower',
      class: 'Infrastructure / Transit',
      purpose: 'Self-anchoring gondola support tower. Lands autonomously, drills into regolith, and deploys the cable sheave.',
      tags: ['deployment', 'infrastructure'],
      description: 'Support tower for transit system',
    },
    {
      id: 'stardozer',
      title: 'Stardozer',
      class: 'Utility / Excavation',
      purpose: 'Wheeled lunar bulldozer; adapter ring detaches on touchdown',
      tags: ['construction'],
      description: 'Earthmoving and grading equipment',
    },
    {
      id: 'stardig',
      title: 'Stardig',
      class: 'Utility / Excavation',
      purpose: 'Robotic rotary-drum excavation machine for below-grade earthworks',
      tags: ['construction'],
      description: 'Drilling and excavation equipment',
    },
    {
      id: 'starpiles',
      title: 'Starpiles',
      class: 'Anchor',
      purpose: 'Crash-lands rods deep into regolith — massive anchor points',
      tags: ['construction'],
      description: 'Pile driver and anchoring system',
    },
    {
      id: 'starscrew',
      title: 'Starscrew',
      class: 'Anchor',
      purpose: 'Giant screw that rotates itself into regolith under rocket torque',
      tags: ['construction'],
      description: 'Screw anchor system',
    },
    {
      id: 'startrack',
      title: 'Startrack',
      class: 'Infrastructure',
      purpose: 'Compressed mass driver track section',
      tags: ['construction', 'infrastructure'],
      description: 'Mass driver track or launcher component',
    },
    {
      id: 'starquiver',
      title: 'Starquiver',
      class: 'Logistics / Long Cargo',
      purpose: 'Vertical quiver delivering long structural stock from Earth',
      tags: ['construction'],
      description: 'Long-beam cargo and structural delivery',
    },

    // ── Governance & Settlement ───────────────────────────────────────────
    {
      id: 'stargov',
      title: 'Stargov',
      class: 'Infrastructure / Governance',
      purpose: "Mayor's office, arbitration chambers, civil registry, and resident services",
      tags: ['governance'],
      description: 'Civic administration and governance hub',
    },
  ],

  categories: [
    { id: 'habitat', label: 'Habitat & Shelter', color: '#8B7355' },
    { id: 'daily-life', label: 'Daily Life', color: '#FFD700' },
    { id: 'health-safety', label: 'Health & Safety', color: '#DC143C' },
    { id: 'mobility', label: 'Getting Around', color: '#4169E1' },
    { id: 'work', label: 'Work & Operations', color: '#228B22' },
    { id: 'life-support', label: 'Life Support', color: '#32CD32' },
    { id: 'power', label: 'Power & Heat', color: '#FF8C00' },
    { id: 'isru', label: 'ISRU & Production', color: '#8B4513' },
    { id: 'construction', label: 'Construction & Site', color: '#A9A9A9' },
    { id: 'deployment', label: 'Deployment', color: '#696969' },
    { id: 'infrastructure', label: 'Infrastructure', color: '#2F4F4F' },
    { id: 'governance', label: 'Governance', color: '#4B0082' },
  ],

  // Module interface specification template (for future tooling)
  interfaceSpec: {
    power: {
      // electrical: { voltage: 'V', amperage: 'A', connector: 'type' },
      description: 'Power input/output specifications',
    },
    data: {
      // bandwidth: 'Mbps', protocol: 'Ethernet/Serial', connector: 'RJ45'
      description: 'Data communications interface',
    },
    thermal: {
      // radiator_area: 'm²', operating_temp: 'K'
      description: 'Thermal interface and radiator',
    },
    mechanical: {
      // coupling_type: 'NASA-STD-4844', load_rating: 'kN'
      description: 'Mechanical docking and structural interface',
    },
  },
};
