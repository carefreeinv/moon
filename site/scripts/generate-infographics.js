#!/usr/bin/env node
/**
 * generate-infographics.js
 *
 * Makes an illustrated scene for each process diagram on the docs pages, once
 * wide (16:9) and once tall (9:16), with the xAI image API (`grok-imagine-image`,
 * text to image). The Mermaid block on the page stays the record of what the
 * process says; the picture is an artist's impression of it, with a few short
 * captions. Each diagram below carries its own scene description and captions,
 * written from the page and adding no hardware the page does not describe.
 *
 * Paid. Run by hand: `npm --prefix site run infographics`. Never wire it into
 * prebuild, build or CI. No paid call is made until someone answers "y" or
 * passes --yes. Needs XAI_API_KEY in site/.env.
 *
 * Output: static/img/infographics/<id>--landscape.jpg and --portrait.jpg, with
 * .cache.json beside them. An entry stores a hash of the model, orientation,
 * prompt and the page's Mermaid text, so an image is made again when any of
 * those change (or with --force). The test in __tests__/infographics.test.js
 * checks that every entry is current.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const {
  hashString,
  loadCacheIndex,
  saveCacheIndex,
  writeFileAtomic,
} = require('./lib/asset-manager');

const SITE_DIR = path.join(__dirname, '..');
const OUT_DIR = path.join(SITE_DIR, 'static/img/infographics');
const MODEL = 'grok-imagine-image';

const ORIENTATIONS = {
  landscape: { aspect: '16:9', shape: 'wide 16:9 landscape', flow: 'left to right' },
  portrait:  { aspect: '9:16', shape: 'tall 9:16 portrait', flow: 'top to bottom' },
};

/** The diagrams turned into infographics. `heading` is the page section the block follows. */
const DIAGRAMS = [
  { id: 'starforge-process', page: 'docs/modules/starforge.mdx', heading: 'Production process',
    scene: 'Starforge, an automated lunar foundry shown as one continuous journey across the grey regolith under a black sky with Earth-free stars. Start: heaps of scrap structural beams and dusty grey Al₂O₃ and iron residue are fed into a large solar-powered induction furnace whose crucible glows orange-white inside a vacuum hall. Molten metal pours into moulds making stacks of 1 m billets. The line then splits: one branch is a rolling mill squeezing glowing billets into I-beams, flat plate and angle iron; the other is an extrusion press pushing out round tube, square hollow section and wire rod. Both branches meet at a bright inspection gantry with scanners measuring a beam. The journey ends at a stack of finished base stock beside a docking port, with a small orbital station glowing in the distance (Pinwheel).',
    captions: ['Induction furnace', 'Billet casting', 'Rolling mill', 'Extrusion press', 'Inspection', 'Base stock'] },
  { id: 'starox-electrolysis', page: 'docs/modules/starox.mdx', heading: 'Electrolysis process',
    scene: 'Starox, a lunar oxygen plant, as one continuous journey. Start: a water supply pipe feeds a large PEM electrolyser stack, a tall glowing cyan cell stack with warm steam. It splits in two: an oxygen line leads to a dryer and a buffer tank and on to a rack of spacesuit life-support backpacks being filled beside a habitat airlock; a hydrogen line leads to a dryer, compressor and storage tank, which sends one pipe to a Sabatier methane reactor and another to a fuel cell that stands as power backup.', captions: ['Water input', 'PEM electrolyser', 'Oxygen dryer and tank', 'Hydrogen storage', 'Fuel cell', 'To Starmethane'] },
  { id: 'starmethane-process', page: 'docs/modules/starmethane.mdx', heading: 'Process',
    scene: 'Starmethane, a lunar methane fuel plant, as one continuous journey. Start: a carbon dioxide supply from a cold trap enters a hot Sabatier reactor, a squat glowing orange catalyst vessel. Methane leaves to a frosty cryogenic liquefier and then to a round insulated storage tank. Water leaves to an electrolyser, which sends hydrogen back in a looping pipe to the reactor and sends oxygen away along a pipe to the neighbouring Starlox plant.', captions: ['Carbon dioxide feed', 'Sabatier reactor', 'Methane liquefier', 'Methane storage', 'Electrolyser', 'To Starlox'] },
  { id: 'starwater-treatment', page: 'docs/modules/starwater.mdx', heading: 'Water treatment process',
    scene: 'Starwater, a closed-loop water treatment line at a lunar base, as one continuous journey. Start: chunks of lunar ice and water arrive in a tank. The water passes in order through a coarse ceramic sediment filter, an activated carbon block filter, a reverse osmosis membrane skid, and a chamber glowing violet with germicidal UV light, then reaches a sensor panel that tests it. Clean water flows on to a bright fresh water network with a tap at a habitat; failed water runs back along a recycle pipe to the first filter.', captions: ['Ice water', 'Sediment filter', 'Carbon filter', 'Reverse osmosis', 'UV sterilisation', 'Quality assay', 'Fresh water', 'Recycle loop'] },
  { id: 'starlox-process', page: 'docs/modules/starlox.mdx', heading: 'Process',
    scene: 'Starlox, a lunar liquid oxygen plant, as one continuous journey. Start: an ice mining rig scrapes frozen regolith in a shadowed crater and sends water in a slurry pipe to a PEM electrolyser. The hydrogen leaves in a pipe toward the Starmethane plant. The oxygen goes to a frosty cryogenic liquefier, then into large white insulated LOX storage tanks, then through a transfer hose to a landed Starship.', captions: ['Ice mining', 'Electrolyser', 'Oxygen liquefier', 'LOX storage', 'To Starmethane', 'Starship transfer'] },
  { id: 'starcrete-process', page: 'docs/modules/starcrete.mdx', heading: 'Process flow',
    scene: 'Starcrete, a lunar building material works, as one continuous journey. Start: a dozer loads excavated grey regolith into a jaw crusher and ball mill that produce fine powder, which falls into a mixing chamber together with a potassium hydroxide solution tank and a water tank. A grey geopolymer slurry flows out and splits three ways: a brick press stamping pre-cast bricks, a pump and hose filling cast-in-place forms for a tunnel liner, and a spray nozzle shotcreting a berm and pad surface.', captions: ['Regolith', 'Crusher and ball mill', 'Mixing chamber', 'Brick press', 'Pump and hose', 'Shotcrete'] },
  { id: 'starpotash-stages', page: 'docs/modules/starpotash.mdx', heading: 'Processing stages',
    scene: 'Starpotash, a lunar potash and lye plant, as one continuous journey. Start: bins of grey char ash and crop ash feed a water leach tank. The leachate passes through ion exchange columns for purification, then an evaporator that boils off water to leave white crystallised potash. A branch of potassium carbonate solution goes to an electrolysis cell that fills a tank of KOH lye and releases carbon dioxide recycled to a habitat and oxygen for its atmosphere.', captions: ['Ash feedstock', 'Water leach', 'Purification', 'Evaporation', 'Potash crystals', 'Electrolysis', 'KOH lye'] },
  { id: 'starevac-sequence', page: 'docs/modules/starevac.mdx', heading: 'Activation and launch sequence',
    scene: 'Starevac, an emergency evacuation capsule at a lunar base, as one continuous sequence. Start: a red alarm beacon flashes in a pressurised module corridor. A lit tunnel leads to a Starevac capsule on its launch mount, hatch closing. Its tunnel and propellant umbilicals pull away, then it lifts off the surface on a plume of exhaust. Beyond, three destinations are shown in orbit and beyond: a lunar surface base, the Gateway station, and a Dragon capsule descending under parachutes toward Earth.', captions: ['Alarm', 'Tunnel to capsule', 'Hatch closes', 'Umbilicals disconnect', 'Launch', 'Gateway', 'Earth return'] },
  { id: 'game-paths', page: 'docs/game.md', heading: 'Playable paths through the game — quick reference',
    scene: 'The five phases of a lunar base strategy game as one rising journey, a stepped landscape that grows from left to right, bottom to top. Phase 1: a rocket on a launch pad at Starbase with a small mission control building. Phase 2: a compact moon outpost with ISRU plants and a dual control room. Phase 3: a larger moon base with a Moon mission control dome and deep tunnels. Phase 4: a lit self-governing settlement with a governance hall. Phase 5: mega-infrastructure on the horizon: a mass driver rail, a crane over a crater, a Gateway station in orbit, a Starlink satellite ring, and a Mars-bound ship.', captions: ['Phase 1 Starbase', 'Phase 2 Dual control', 'Phase 3 Moon MCC', 'Phase 4 Stargov', 'Phase 5 Mega-infrastructure'] },
  { id: 'starcannon-layout', page: 'docs/modules/starcannon.mdx', heading: 'System layout',
    scene: 'Starcannon, a lunar ice mass driver at the south pole, as one continuous journey across grey regolith under a black sky. Start: a field of flat solar panels feeds power along a cable to two squat capacitor banks. From them a very long, straight, 2 km track of closely spaced ring-shaped coil stations runs away toward the horizon, shown foreshortened. At the loading end an ice block loader drops a pale block of ice onto a thin aluminium sled, and a Stardozer, a low tracked dozer, nudges the block into place; a separate return rail runs beside the track for the sled. At the far launch end the track tilts up slightly and a block of ice leaves it in a bright streak, climbing toward the black sky and a distant ring-shaped catch net with a water tank in lunar orbit. No Earth close to the surface.',
    captions: ['Solar farm', 'Capacitor bank', 'Coil track', 'Ice block loader', 'Stardozer', 'Launch end', 'Pinwheel catch net'] },
  { id: 'starmail-layout', page: 'docs/modules/starmail.mdx', heading: 'Physical layout',
    scene: 'Starmail, a pressurised logistics module at a lunar base, shown as a cutaway of one horizontal cylinder resting on the regolith so its interior zones read left to right. Inside, in order: a receiving bay with crates, a packaging station with a heat sealer and label printer, tall inventory racks, a secure store with a locked cage, an outbound staging area with stacked parcels, and an ops terminal with glowing screens. Three connections leave the hull: a pressurised tunnel to the rest of the base at one end, a large round cargo airlock port on the side with a tracked sled passing a crate through to the surface, and a sealed arm root port on the opposite end face. The hull is anchored on the ground with no engines. No people.',
    captions: ['Receiving bay', 'Packaging station', 'Inventory racks', 'Secure store', 'Outbound staging', 'Ops terminal', 'Cargo airlock', 'Tunnel to base'] },
  { id: 'starvault-layout', page: 'docs/modules/starvault.mdx', heading: 'Facility layout',
    scene: 'Starvault, an unpressurised data campus at the lunar south pole, as one wide scene across grey regolith under a black sky. Three long cylinders lie side by side, each buried under a deep mound of regolith with only their ends and a power bus visible: the first glows with rows of server blades, the second with storage racks, the third with antenna electronics. A thick power bus and sealed conduit link the three mounds. Beside them a very large flat radiator array of pale panels stands facing the dark sky, the biggest structure in view, and a field of fixed flat solar panels sits near it. A single fixed communications dish points toward the horizon. The cylinders are separate, not joined end to end, and have no engines. No people.',
    captions: ['Vault A compute', 'Vault B storage', 'Vault C comms', 'Power bus', 'Radiator array', 'Solar array', 'Comms dish'] },
  { id: 'stardata-architecture', page: 'docs/modules/stardata.mdx', heading: 'Architecture',
    scene: 'Stardata, the data module of a lunar base, shown as a cutaway of one pressurised cylinder with three equipment racks inside: a compute cluster of server blades and circuit boards, a storage array of tall drive racks with a tape archive, and a communications rack with a small dish feed, all wired by glowing fibre into one central base LAN switch in the middle. From the switch three fibre trunks run out through tunnel conduit to three neighbouring modules drawn as simple pressurised cylinders: one with sensor feeds, one with life support plant, one with processing plant. The module sits anchored on the regolith with no engines. No people.',
    captions: ['Compute cluster', 'Storage array', 'Comms rack', 'Base LAN switch', 'Starbay', 'Starhome', 'ISRU modules'] },
  { id: 'starboost-concept', page: 'docs/starboost.mdx', heading: 'Concept',
    scene: 'Starboost, a reusable Earth–Moon transfer bus, shown as one looping journey through space. The vehicle is a short, flat-topped, bare stainless steel rocket stage with engines at its base and a docking ring on its open top collar, and it has no heat shield. Start: it floats fuelled in low Earth orbit above the blue curve of Earth. A bright engine burn sends it toward the Moon. It cruises through dark space with a payload module mated on its top ring. Near the Moon the payload is released and drops away toward the grey cratered surface for its own descent, while Starboost swings around the Moon on a curved free-return path back toward Earth. Back at Earth it dips into the thin upper atmosphere several times in shallow aerobraking passes, each leaving a faint glowing trail, lowering its orbit step by step. It ends beside a tanker spacecraft in low Earth orbit, joined by fuel lines for refuelling, ready for the next mission.',
    captions: ['LEO, fuelled', 'TLI burn', 'Cruise', 'Payload released', 'Free-return to Earth', 'Aerobraking passes', 'Tanker refuel'] },
  { id: 'starboost-x-sprint', page: 'docs/starboost.mdx', heading: 'Mission profiles enabled', block: 0,
    scene: 'A Starboost-X cluster as a high-delta-V booster stage beneath a Starship in low Earth orbit, drawn as one stack with the curve of Earth below. Six short, flat-topped, bare stainless steel Starboost units, each wearing a hexagonal exoskeleton frame, stand side by side in one compact block, their long axes parallel and their frames meeting flat to flat. A Starship sits nose-up on top of the block, joined at the top docking ring. All the engines at the base of the block fire together in one bright plume.',
    captions: ['Starship', 'Top docking ring', 'Starboost-X cluster', 'Engines fire together'] },
  { id: 'starboost-x-moon-crane', page: 'docs/starboost.mdx', heading: 'Mission profiles enabled', block: 1,
    scene: 'A Starboost-X Moon Crane in low lunar orbit. Exactly six short, flat-topped, bare stainless steel Starboost units, each in a hexagonal exoskeleton frame, are docked side by side along their long axes in a hexagonal ring around one empty hexagonal cell, forming a rigid truss, seen from slightly off its axis so the open centre shows. A single cable runs down through the open centre cell to a large Starship-diameter payload module hanging below, descending slowly toward the grey cratered lunar surface far beneath. Show nothing else: no gantry, tower, crane arm or station, nothing above the ring, only the ring, the cable, the payload and the Moon. Do not write the name of the structure anywhere.',
    captions: ['Low lunar orbit', 'Hexagonal ring', 'Empty centre cell', 'Descent cable', 'Payload descending', 'Lunar surface'] },
  { id: 'starboost-thrust-axis', page: 'docs/starboost.mdx', heading: 'Thrust axis geometry',
    scene: 'A propulsive rotating station seen from the side, with its axis vertical. A single ring of twelve identical short, flat-topped, bare stainless steel Starboost units in hexagonal frames stands upright side by side around an empty centre, each unit with its long axis parallel to the central axis and its engines at the bottom, all pointing down. There is no central column, spindle, spokes or hub. A few Starhome habitat modules hang off the outer corners of the ring, radially outward and beyond the mated units, their floors facing away from the axis. A bright thrust plume streams down from the engines. In one corner is a small inset of the same ring seen from above along its axis, with the Starhomes spaced evenly around its rim and a soft motion blur showing that it spins. Show nothing else: no other structures or spacecraft.',
    captions: ['Starhomes on outer face', 'Ring of Starboost units', 'Engines', 'Thrust along the axis', 'Ring spins in this plane'] },
  { id: 'starboost-terminal-landers', page: 'docs/starboost.mdx', heading: 'Terminal landers: Starships docked at the top face',
    scene: 'A Starboost ring in transit seen from the side with its axis vertical. A single ring of identical short, flat-topped, bare stainless steel Starboost units in hexagonal frames stands upright side by side around an empty centre, with the engines at the bottom of the ring and the top face flat. Three compact Starships are docked nose-first to top docking rings on that top face: each Starship hangs nose-down with its nose touching the ring and its body pointing straight up away from the ring, so its base, with black heat shield tiles, is the highest part. The Starboost units themselves have no heat shield. Show nothing else: no conveyors, rails, robots, welding sparks, platforms or buildings.',
    captions: ['Starboost ring', 'Top docking rings', 'Starships docked nose-first', 'Heat shield at base', 'Engines'] },
];

/** The Mermaid block after `## heading`: the first, or the 0-based `block`th when a heading holds several. */
function extractMermaid(pageText, heading, block = 0) {
  const start = pageText.search(new RegExp(`^#{2,4} ${heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'm'));
  if (start < 0) throw new Error(`heading not found: ${heading}`);
  const blocks = [...pageText.slice(start).matchAll(/^```mermaid\n([\s\S]*?)^```/gm)];
  if (!blocks[block]) throw new Error(`no mermaid block ${block} after: ${heading}`);
  return blocks[block][1];
}

function buildPrompt(diagram, orientation) {
  const o = ORIENTATIONS[orientation];
  return (
    `${o.shape} cinematic concept-art infographic, richly illustrated, painterly sci-fi, warm industrial glow against cool moonlight, ` +
    `reading ${o.flow} as a single flowing scene, not a flowchart: no boxes, no grid, no arrows drawn as lines, ` +
    `let the machines, conveyors and glowing metal carry the eye along the process. ${diagram.scene} ` +
    `Add only these short captions, each spelled exactly, each appearing exactly once, in clean white sans-serif lettering near its machine, in this order: ${diagram.captions.map((c) => `"${c}"`).join(', ')}. ` +
    'No other text, no numbers, no logos, no watermarks, no people.'
  );
}

/** Prompt, cache key and hash for one image of a diagram. */
function describe(diagram, orientation) {
  const source = extractMermaid(fs.readFileSync(path.join(SITE_DIR, diagram.page), 'utf8'), diagram.heading, diagram.block);
  const prompt = buildPrompt(diagram, orientation);
  return {
    key: `${diagram.id}--${orientation}`,
    prompt,
    hash: hashString(`${MODEL}\n${orientation}\n${prompt}\n${source}`),
  };
}

/** Text-to-image, no reference: the scene prompt alone sets the picture. */
async function callGenerate({ fetchImpl, apiKey }, prompt, aspect) {
  const res = await fetchImpl('https://api.x.ai/v1/images/generations', {
    method:  'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body:    JSON.stringify({ model: MODEL, prompt, aspect_ratio: aspect, response_format: 'b64_json' }),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = undefined; }
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${data?.error?.message ?? text.slice(0, 200)}`);
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) throw new Error('xAI returned no image data');
  return b64;
}

async function askOperator(count) {
  if (!process.stdin.isTTY) return null;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise((resolve) => rl.question(`Make ${count} paid infographics? [y/N] `, resolve));
  rl.close();
  return /^y(es)?$/i.test(answer.trim());
}

const HELP = `generate-infographics — Grok Imagine scenes for the process diagrams (paid; needs XAI_API_KEY)

  (no options)   make only missing or out-of-date images
  --id=a,b       only those diagrams (${DIAGRAMS.map((d) => d.id).join(', ')})
  --force        make the chosen images again even if cached
  --adopt        record existing images as current without making them again (after a prompt-only edit)
  --dry-run      list what would be made; no API call
  --yes          do not ask before the paid calls
`;

function parseArgs(argv) {
  const options = {};
  for (const arg of argv) {
    const [flag, ...rest] = arg.split('=');
    const value = rest.join('=');
    if (flag === '--id' && value) options.ids = value.split(',').map((s) => s.trim());
    else if (arg === '--force') options.force = true;
    else if (arg === '--adopt') options.adopt = true;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--yes') options.yes = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else throw new Error(`unknown option: ${arg}`);
  }
  return options;
}

async function main({
  apiKey    = process.env.XAI_API_KEY,
  fetchImpl = globalThis.fetch,
  outDir    = OUT_DIR,
  diagrams  = DIAGRAMS,
  ids       = undefined,
  force     = false,
  adopt     = false,
  dryRun    = false,
  yes       = false,
  confirm   = askOperator,
  log       = console.log,
} = {}) {
  if (!apiKey && !dryRun) {
    log('generate-infographics: XAI_API_KEY not set — nothing made.');
    return 1;
  }
  const unknown = (ids ?? []).filter((id) => !diagrams.some((d) => d.id === id));
  if (unknown.length) throw new Error(`unknown id: ${unknown.join(', ')}. Known: ${diagrams.map((d) => d.id).join(', ')}`);

  const cacheFile = path.join(outDir, '.cache.json');
  const cache = loadCacheIndex(cacheFile);

  const wanted = [];
  for (const diagram of diagrams) {
    if (ids && !ids.includes(diagram.id)) continue;
    for (const orientation of Object.keys(ORIENTATIONS)) {
      const { key, prompt, hash } = describe(diagram, orientation);
      const outPath = path.join(outDir, `${key}.jpg`);
      if (!force && fs.existsSync(outPath) && cache[key]?.hash === hash) continue;
      wanted.push({ key, orientation, prompt, hash, outPath });
    }
  }

  if (adopt) {
    const present = wanted.filter((w) => fs.existsSync(w.outPath));
    for (const w of present) cache[w.key] = { hash: w.hash, model: MODEL, timestamp: new Date().toISOString(), adopted: true };
    if (present.length) saveCacheIndex(cacheFile, cache);
    log(`generate-infographics: adopted ${present.length} existing images. No API call made.`);
    return 0;
  }
  if (dryRun) {
    for (const w of wanted) log(`  would make ${w.key}.jpg\n    ${w.prompt}`);
    log(`generate-infographics: dry run, ${wanted.length} images. No API call made.`);
    return 0;
  }
  if (!wanted.length) {
    log('generate-infographics: all images current.');
    return 0;
  }
  if (!yes) {
    log(`generate-infographics: ${wanted.length} paid images needed: ${wanted.map((w) => w.key).join(', ')}`);
    const answer = await confirm(wanted.length);
    if (answer !== true) {
      log(answer === null ? 'generate-infographics: no terminal to ask; run again with --yes. Nothing made.' : 'generate-infographics: cancelled.');
      return 1;
    }
  }

  fs.mkdirSync(outDir, { recursive: true });
  let failed = 0;
  for (const w of wanted) {
    try {
      const b64 = await callGenerate({ fetchImpl, apiKey }, w.prompt, ORIENTATIONS[w.orientation].aspect);
      writeFileAtomic(w.outPath, Buffer.from(b64, 'base64'));
      cache[w.key] = { hash: w.hash, model: MODEL, timestamp: new Date().toISOString() };
      saveCacheIndex(cacheFile, cache);
      log(`  ${w.key}: ok`);
    } catch (err) {
      failed += 1;
      log(`  ${w.key}: ERROR — ${err.message}`);
    }
  }
  log(`generate-infographics: ${wanted.length - failed} made, ${failed} failed.`);
  return failed ? 1 : 0;
}

module.exports = { main, parseArgs, extractMermaid, buildPrompt, describe, ORIENTATIONS, DIAGRAMS };

if (require.main === module) {
  require('dotenv').config({ path: path.join(SITE_DIR, '.env') });
  (async () => {
    const { help, ...options } = parseArgs(process.argv.slice(2));
    if (help) {
      process.stdout.write(HELP);
      return 0;
    }
    return main(options);
  })().then(
    (code) => process.exit(code),
    (err) => {
      console.error('generate-infographics:', err.message);
      process.exit(1);
    },
  );
}
