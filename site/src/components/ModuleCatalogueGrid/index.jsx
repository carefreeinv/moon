import { useState } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

// ---------------------------------------------------------------------------
// Module data — id, display title, class, short purpose
// ---------------------------------------------------------------------------
const MODULES = [
  { id: 'starbay',      title: 'Starbay',      cls: 'Infrastructure / Airlock',           purpose: 'Primary airlock and EVA operations hub' },
  { id: 'stargarage',   title: 'Stargarage',   cls: 'Infrastructure / Garage',            purpose: 'Pressurised rover, drone, and EVA suit maintenance bay' },
  { id: 'starworkshop', title: 'Starworkshop', cls: 'Infrastructure / Workshop',          purpose: 'Clean pressurised fabrication workshop' },
  { id: 'startube',     title: 'Startube',     cls: 'Infrastructure / Tunnel',            purpose: 'Pressurised inter-module corridor' },
  { id: 'startower',    title: 'Startower',    cls: 'Infrastructure / Transit',           purpose: 'Self-anchoring gondola support tower' },
  { id: 'starpiles',    title: 'Starpiles',    cls: 'Anchor',                             purpose: 'Crash-lands rods deep into regolith — massive anchor points' },
  { id: 'starscrew',    title: 'Starscrew',    cls: 'Anchor',                             purpose: 'Giant screw that rotates itself into regolith under rocket torque' },
  { id: 'starhome',     title: 'Starhome',     cls: 'Habitat',                            purpose: 'Upper-stage habitat shell; lands with a detachable reusable nose' },
  { id: 'startent',     title: 'Startent',     cls: 'Habitat',                            purpose: '1–6 tower anti-radiation tent with double-wall water shielding' },
  { id: 'startrack',    title: 'Startrack',    cls: 'Infrastructure',                     purpose: 'Compressed mass driver track section' },
  { id: 'startruck',    title: 'Startruck',    cls: 'Mobility / Intra-Base',              purpose: 'Self-driving cart train for intra-base crew and cargo movement' },
  { id: 'starhopper',   title: 'Starhopper',   cls: 'Mobility',                           purpose: 'Sub-orbital hopper for long-distance lunar surface traversal' },
  { id: 'starheater',   title: 'Starheater',   cls: 'Utility',                            purpose: 'Nuclear heating stage; distributes hot water to nearby modules' },
  { id: 'stardozer',    title: 'Stardozer',    cls: 'Utility',                            purpose: 'Wheeled lunar bulldozer; adapter ring detaches on touchdown' },
  { id: 'starpower',    title: 'Starpower',    cls: 'Power / Defence',                    purpose: 'Hub-and-spokes solar array with high-power laser tower' },
  { id: 'starmirror',   title: 'Starmirror',   cls: 'ISRU / Lighting',                    purpose: 'Deployable crater-rim mirror for sunlight redirection or ice extraction' },
  { id: 'stargarden',   title: 'Stargarden',   cls: 'Life Support',                       purpose: 'Pressurised greenhouse with water-shell shielding and hydroponics' },
  { id: 'starbano',     title: 'Starbano',     cls: 'Life Support / ISRU',                purpose: 'Pressurised restroom; pyrolysis reactor converts waste to useful outputs' },
  { id: 'starhelium',   title: 'Starhelium',   cls: 'ISRU / Mining',                      purpose: 'Mobile He-3 extraction vehicle for solar-wind-implanted regolith' },
  { id: 'starfusion',   title: 'Starfusion',   cls: 'Power (Experimental)',               purpose: 'Compact ³He + D fusion reactor with direct charged-particle conversion' },
  { id: 'starpotash',   title: 'Starpotash',   cls: 'Chemical Production',               purpose: 'Extracts potassium carbonate and KOH from char ash and crop residue' },
  { id: 'starlox',      title: 'Starlox',      cls: 'ISRU / Propellant',                  purpose: 'Electrolyses polar water ice to produce LOX for propellant' },
  { id: 'starmethane',  title: 'Starmethane',  cls: 'ISRU / Propellant',                  purpose: 'Sabatier reactor synthesises liquid methane from CO₂ and H₂' },
  { id: 'starox',       title: 'Starox',        cls: 'Life Support / ISRU',               purpose: 'Electrolyses base water supply into O₂ and H₂' },
  { id: 'starwater',    title: 'Starwater',    cls: 'Life Support / Water',               purpose: 'Base-wide water monitoring, filtration, and quality assurance' },
  { id: 'starcrete',    title: 'Starcrete',    cls: 'Construction / ISRU',               purpose: 'Geopolymer concrete plant from milled regolith and KOH solution' },
  { id: 'starquiver',   title: 'Starquiver',   cls: 'Logistics / Long Cargo',            purpose: 'Vertical quiver delivering long structural stock from Earth' },
  { id: 'starmail',     title: 'Starmail',     cls: 'Logistics / Shipping Operations',   purpose: 'Cargo receiving, inventory management, and logistics coordination hub' },
  { id: 'starevac',     title: 'Starevac',     cls: 'Safety / Emergency Evacuation',     purpose: 'Standby post housing one 4-person Earth-return capsule, launch-ready' },
  { id: 'stardata',     title: 'Stardata',     cls: 'Infrastructure / IT',               purpose: 'Pressurised compute, storage, and comms node' },
  { id: 'starguard',    title: 'Starguard',    cls: 'Security / Safety',                 purpose: 'Perimeter sensors, EVA tracking, and emergency response coordination' },
  { id: 'stargov',      title: 'Stargov',      cls: 'Infrastructure / Governance',       purpose: "Mayor's office, arbitration chambers, civil registry, and resident services" },
  { id: 'starburrow',   title: 'Starburrow',   cls: 'Infrastructure / Subterranean Hub', purpose: 'Pressurised hub buried vertically in a Stardig-excavated pit' },
  { id: 'stardig',      title: 'Stardig',      cls: 'Utility / Excavation',              purpose: 'Robotic rotary-drum excavation machine for below-grade earthworks' },
  { id: 'starcafe',     title: 'Starcafe',     cls: 'Habitat / Life Support',            purpose: 'Full galley, communal dining room, cold storage, and coffee bar' },
  { id: 'starcare',     title: 'Starcare',     cls: 'Habitat / Personal Care',           purpose: 'Barbershop, dental hygiene suite, nail care, and social function' },
  { id: 'stargym',      title: 'Stargym',      cls: 'Habitat / Fitness',                 purpose: 'Fitness facility with centrifuge track, resistance machines, and therapy' },
  { id: 'starcarousel', title: 'Starcarousel', cls: 'Habitat / Centrifuge',              purpose: 'Tower-mounted swing-ride centrifuge; 1G communal space for 16 crew' },
  { id: 'starhospital', title: 'Starhospital', cls: 'Medical',                           purpose: 'Surgical suite, trauma bay, imaging, inpatient ward, and telemedicine' },
  { id: 'startriage',   title: 'Startriage',   cls: 'Medical / Emergency',               purpose: 'Standalone trauma bay and surgical suite; the base’s first medical asset' },
  { id: 'starmorgue',   title: 'Starmorgue',   cls: 'Medical / Civil',                   purpose: 'Dignified remains management, forensic examination, and repatriation' },
  { id: 'starmom',      title: 'Starmom',      cls: 'Medical / Habitat',                 purpose: 'Prenatal and maternity care in four tiers, surface suite to orbital delivery' },
  { id: 'starschool',   title: 'Starschool',   cls: 'Habitat / Education',               purpose: 'Classrooms, laboratory, library, and maker space on the Pinwheel LLO station' },
  { id: 'staroffice',   title: 'Staroffice',   cls: 'Habitat / Operations',              purpose: 'Command, coordination, and professional workspace module' },
];

// Modules that have a pre-generated SVG thumbnail
const HAS_THUMBNAIL = new Set([
  'starbano', 'starcafe', 'starcare', 'stardata', 'stargarden',
  'stargym', 'starhome', 'starhospital', 'starlox', 'staroffice', 'starquiver',
  'startower', 'starworkshop',
  // Batch 5
  'starbay', 'starpower', 'stardozer', 'starwater', 'starevac',
  // Batch 6
  'stargarage', 'starox', 'starmethane', 'starguard', 'starcrete',
  // Batch 7
  'starfusion', 'stargov', 'starmail', 'starpotash', 'starburrow',
  'stardig', 'starheater', 'starhelium', 'starhopper', 'starmirror',
  'starpiles', 'starscrew', 'startent', 'startrack', 'startruck',
]);

// ---------------------------------------------------------------------------
// Single module tile
// Image priority: /img/grok-renders/{id}.jpg → /img/thumbnails/{id}.svg → placeholder
// The images are committed static files (regenerate with `npm run build-images`).
// <img src> is not rewritten by Docusaurus, so paths go through useBaseUrl.
// ---------------------------------------------------------------------------
function ModuleTile({ module }) {
  // 0 = try grok render, 1 = try svg thumbnail, 2 = show placeholder
  const [imgStage, setImgStage] = useState(HAS_THUMBNAIL.has(module.id) ? 0 : 2);

  const renderSrc = useBaseUrl(`/img/grok-renders/${module.id}.jpg`);
  const thumbSrc = useBaseUrl(`/img/thumbnails/${module.id}.svg`);
  const imgSrc =
    imgStage === 0 ? renderSrc :
    imgStage === 1 ? thumbSrc  : null;

  // Link target is absolute, not `./${module.id}`: this grid renders on
  // /docs/modules, whose relative base is /docs/, so a relative link would
  // resolve to /docs/<id> and miss the modules/ segment.
  return (
    <Link to={`/docs/modules/${module.id}`} className={styles.tile}>
      <div className={styles.imageWrap}>
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={module.title}
            className={`${styles.tileImg}${imgStage === 0 ? ` ${styles.grokImg}` : ''}`}
            loading="lazy"
            onError={() => setImgStage(s => s + 1)}
          />
        ) : (
          <div className={styles.placeholder}>
            <span className={styles.placeholderText}>
              {module.title.replace(/^star/i, '').toLowerCase()}
            </span>
          </div>
        )}
      </div>
      <div className={styles.tileInfo}>
        <strong className={styles.tileTitle}>{module.title}</strong>
        <span className={styles.tileCls}>{module.cls}</span>
        <span className={styles.tilePurpose}>{module.purpose}</span>
      </div>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Exported grid component
// ---------------------------------------------------------------------------
export default function ModuleCatalogGrid() {
  return (
    <div className={styles.grid}>
      {MODULES.map(m => <ModuleTile key={m.id} module={m} />)}
    </div>
  );
}
