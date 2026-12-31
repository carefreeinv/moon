# Changelog

All notable changes to Luna Base Alpha are recorded here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed
- The Starox page is checked claim by claim and now carries footnotes to its sources. Its power figure was about nine times too high: ~20 kWe at full rate, not ~150 kWe (the oxygen and power budget calculators follow). Breathing oxygen is 0.9 kg per person per day, up from 0.84, and a 6-hour EVA uses 0.55 kg per person, up from 0.5. The 48-hour hydrogen store needs about 330 kg. The page also no longer says that electrolysing imported water ends oxygen imports, that Starox can supply most of Starmethane's hydrogen, or that it can draw on Starpotash and Starlox before they arrive in Phase 2. It marks as open that it needs Starwater, which lands one flight later.
- 3D viewers now open on a mode that has a render, so the render shows when the page opens. Before, 22 pages (Starburrow, Starlab, Starwater and 19 others) opened on their Interior mode, which has no render, and showed none; they now open on the first mode with a render, usually the exterior, and Interior is one ‹ › click away. The four pages with an Interior render (Starbay, Stargarden, Starhospital, Starox) still open on it. Starspin has no render yet. The render script keeps `renderIds.json` in step with the render folder, and a test fails if they differ or a page opens on a mode without a render.

### Added
- Docs pages can be audited: each claim gets a class, a verdict and, where it is a fact, a source shown as a footnote that says where in the source it is. `npm --prefix site run check-claims` checks audited pages, `-- --report <page>` lists the figures no audit covers yet, and `-- --links` opens every source link. The tests run the same check, so an audited page fails if a figure is unlisted, a calculation is wrong, a citation is broken or two audited pages disagree. The contributing page describes the method. Starox is the first audited page; the others are not checked yet.
- The welcome page, the README and the Beta menu say that most figures have not been fact-checked, and ask for help. The contributing page explains how to take one page: the audit plans are public in `.plans/features/`.
- Every model viewer has a **Print** button that downloads an STL of the view on screen, named for the page, mode and scale (for example `starhome-exterior-1to100.stl`). A scale choice beside it sets how big it prints: 1:100 (the default) makes one metre 10 mm, so a 12 m module is 120 mm; 1:50 and 1:200 are the alternatives. The file is built in the browser when the button is clicked, so pages load no extra code. Cut-open views (interior, cutaway, section) have no button. The STL is the shape as drawn, with no colour: thin walls and fine detail may need repair or a larger scale before a slicer accepts it. The older STL viewer has a Print link to its own file.
- The five diagrams on the Starboost page (the concept loop, the Starship sprint, the Moon Crane, the thrust-axis geometry and the terminal landers) each have an illustrated scene, wide on desktop and tall on phones, above their Mermaid block, which stays on the page, collapsed. The page has its own share card, from the concept scene. The pictures are artists' impressions: they add machinery the page does not describe in places, so the Mermaid block and the text remain the record. `npm --prefix site run infographics` makes them (paid, asks first).

## [0.4.0] — 2026-12-19

### Added
- Shared links now unfurl as a 1200×630 card (`og:image`, `twitter:image`, `summary_large_image`). The default card is the Starforge production scene under the site title and tagline. The 13 pages that own an infographic (Starforge, Starox, Starmethane, Starwater, Starlox, Starcrete, Starpotash, Starevac, Starcannon, Starmail, Starvault, Stardata and the game page) show that scene instead. `npm --prefix site run social-cards` makes the cards from the committed infographics (local, no network), and a test checks each card's size and the front-matter wiring.

## [0.3.0] — 2026-12-19

### Fixed
- The viewer keeps a page's committed AI render on screen when the browser cannot create a WebGL context; the "3D viewer unavailable" notice and Retry button now sit over the render instead of replacing it. A test now checks that every committed render maps to a viewer mode and that every rendered page has its first-mode render.
- Line figures (the deck plans on Starhospital, Starlab and Staroffice, and the other eleven figure pages) now render through one `Figure` component: the sheet's box is reserved from its size before the SVG loads, it loads eagerly rather than lazily, and a caption stays under it. The dark-mode ink inversion applies to these figures only, not to every SVG image on a page, and a test fails if a referenced figure file is missing, empty, unparseable or sized differently from its viewBox, or if a Deck plans section loses its figure.

### Added
- Starcannon (System layout), Starmail (Physical layout), Starvault (Facility layout) and Stardata (Architecture) show an illustrated scene of their layout, wide on desktop and tall on phones, above the Mermaid diagram, which stays on the page, collapsed.
- Pinwheel has a Full gravity viewer mode: the 120-unit ring (corner radius 208 m, 2 RPM) with six module bodies on its outer rim, long axis radial, floor end outermost and dome toward the hub, about 1 g at the floors. Starschool (Docked), Starmom (Orbital Module) and Starhome (Station) now show their module attached to a fragment of that rim, and the Pinwheel, Starschool, Starmom, Starhome pages say which ring gives about 1 g and what the 12-unit ring gives. The image prompts for these four views describe the rim; their renders are not yet remade.
- Nine process diagrams now have an illustrated scene, wide on desktop and tall on phones, above their Mermaid block (which stays on the page, collapsed): Starforge production, Starox electrolysis, Starmethane, Starwater treatment, Starlox, Starcrete, Starpotash stages, the Starevac launch sequence, and the game's playable paths. `npm --prefix site run infographics` makes them (paid, asks first), and a test checks each has both images, alt text and a current cache entry.
- Starcommons has a photoreal render, so the module list page shows it instead of the line-drawing thumbnail. Starspin keeps its thumbnail until a render that matches its model is approved.

### Changed
- Five staged assemblies are drawn as patent-style figures instead of Mermaid flowcharts, one panel per stage, each with the original stage text kept as a numbered list: the Startower mission sequence, the Startrack folded-to-welded deployment (lengths to scale), the Startube auto-mate collar (stages 1 to 3, half-section), and the Starpower and Stargarden stowed-and-deployed pairs. The contributing guide says when a staged assembly is a figure and when it stays Mermaid.
- The Starcommons Exterior image prompt asks for warm light from the windows and a lit entrance with no people, a hull anchored on the regolith and no engines at its base, and its Descent prompt places the engine plumes at the escape tower; the Starspin Landed prompt describes the plain upright cylinder with an entry stair instead of folded arms, with no engines or landing legs.

## [0.2.0] — 2026-12-18

### Changed
- Starcrete visibly rolls: two crawler tracks with road wheels and tread lugs stand either side of the chassis, which is carried above the ground on frame beams (it used to sit as a solid block on thin hidden tracks); the Overview camera is lower and the image prompt asks for the tracks.
- Starmom's red cross panel now sits on the front (-Y) face, where the viewer and renders look; its Surface Suite viewer mode has an exterior image prompt and Overview and Cross panel cameras (the prompt used to describe an interior), and the Descent prompt no longer mentions engine plumes.
- The Startube end caps now present the standard module-port mating face: a flange at the standard collar size, a rectangular hatch frame and door of the standard opening, and four alignment pins on the diagonals (they were bare flat discs). The docking-mode port stub uses the standard collar and flange with matching pin holes, and the viewer has a Mating end camera.
- Starscrew looks like a boring machine: one continuous helical auger flight (2 m pitch) winds up the body instead of stacked rings, the nose is a wider cutterhead with spiral cutter spokes, carbide teeth and a toothed shield ring, and its Overview camera, image prompts and page text say so.
- The Starforge render is remade, and its prompt now asks for a black starry sky with no Earth or planet in view and no people (the first remake put Earth huge and close in the sky).
- Starschool's first viewer mode opens on a 3/4 Overview from below that shows the whole cylinder (windows, radiator panels, observation dome, docking collar), and its image prompt shows the module docked to the Pinwheel station.
- Startrack is now modelled as it is described: a pair of rails on two scissor-lattice trusses with cross ties, tension cables, footpads and winch motors, shown folded (Transit), half open (new Expanding mode) and fully deployed. The Deployed mode is the first viewer mode, its image prompts describe the lattice, and the old railway-track model and the descent engines at its base are gone. The folded Transit stack, winch boxes included, fits the 8 m payload envelope, the Expanding and Transit images are described as in space, and the page gives the modelled gauge and section length.
- The Starburrow viewer opens on a new Cutaway mode: a block of regolith and the buried hull are sliced open together, so the hub column, three gallery floors, collar and dock stubs show in section underground. Its Overview camera and image prompt describe the cutaway; the Surface, Interior and Transit modes are unchanged.
- Starquiver has no engines: the three descent engines under its base plate are gone from the model, the page's landing sequence and scrap table now say it is delivered by a Starnose descent stage, and its image prompts ask for plain end plates with no nozzles. In the horizontal landed view the skid rails now run under the bundle (they were a full length off to one side).
- The Starox model has larger oxygen and hydrogen tanks, a closed pipe ring with a vertical manifold and branch pipes, and its Overview camera and image prompt now show the tank bank; the Starvault campus lies on a ground slab, with its three vaults on their sides under regolith mounds with end hatches, white radiator panels on legs, and a solar mast and dish standing on the ground. `strut` is exported from the shared model library.
- The game camera starts low behind the character and tilted up, so the module landing ahead is in view as it descends. Looking down still works as before; the camera's aim rises as it drops.
- Four renders were removed as inaccurate: Starspin (its slideshow slide too), Starspin's landed and descent views, and Starboost's Hex-7 view, which has no render for now.
- The Starexo frame is tied to the module at both ends: a hexagonal band at the top and at the bottom of the body, with six open spokes from the hull to the corner posts (no plates, and a docking opening above stays clear). Starboost-X, Pinwheel and Starexo all use it. Pinwheel's frames now wrap each unit from end to end (they were half a body too high), and it has a closer Overview camera.
- Starspin stands on a ring foundation slab held by twelve anchor piles, and its pods ride wheeled bogies on a circular ground track, in the 3D model and the page text.
- The home page slideshow no longer shows Starspin; its render was removed as inaccurate.
- The game says it is an early test: an "EARLY TEST" badge in its top bar, a notice on the start panel, "(early test)" in the page title, and a caution at the top of the game docs page.
- The 3D viewer is the first thing under the title and class line on every page that has one: Starhome, Starmom, Startower, Startube, Pinwheel, Starboost and Starexo now show it above their introductions; a test keeps the order.
- Starboost-X units carry a hexagonal Starexo frame (six identical flat faces, three latch levels) instead of round ribs and rings, and dock flat to flat with no gap. Octo-9 is gone, since eight-sided frames cannot tile; larger clusters are hexagonal rings of 6, 12, 18 … units. Pinwheel is a hexagonal ring of 12 units docked face to face (no connecting bars) with six booms and Starhomes, one on each corner unit, instead of four. The transit-mode ring on the Starboost page is 18 units (the third hexagonal ring) instead of 16; its ΔV is unchanged, and its accelerations and de-spin times are scaled from the 16-unit figures.
- The home page hero shows only the title: the tagline, the Shackleton Crater coordinates line and the "Read the Docs" button are gone.
- The SVG figures are black ink on a transparent background; dark mode inverts them to white ink.
- Twelve technical drawings (cross-sections, plans, stacks) are patent-style SVG figures with numbered callouts, drawn to scale where the module pages and 3D models give sizes (a test keeps them in step); the Startube auto-mate and Stardig procedures are flowcharts.
- The remaining 34 ASCII drawings in the docs (physical layouts and cross-sections) are now Mermaid diagrams. Chemical equations and numbered procedures stay as text.

### Fixed
- In the game, the Starhome lander no longer descends twice: it reached the ground at 85% of the descent time, jumped back up to its start height and came down again. It now descends once and slows to a stop at touchdown.
- The spin-gravity tables on the Starboost page gave higher gravity at a Starhome's ceiling than at its floor; floor is the outer end, where gravity is highest, and the tables are recomputed for hexagonal rings of 6k units (about 0.16 g at 12 units, 0.39 g at 42, 0.99 g at 120 at 2 RPM). The Starhome page no longer says the Pinwheel gives 1G.
- Text is readable in dark and light mode: the Descent Planner no longer shows near-invisible labels on its light panels in dark mode, light-mode links, tags and the Donate button use a darker blue (they were 2:1 on white), and the dimmest viewer and orbit-graph text is lifted to at least 4.5:1. A test keeps the planner's colours above the WCAG AA contrast.
- 3D viewer modes that opened cropped, tiny or edge-on have their own camera views (Starburrow, Starcannon, Starcarousel, Starcrete, Stardozer, Starhome Station, Starpiles, Starquiver, Starspin, Startent, Startrack, Starvault, Starwater), and a mode can set `noLabel` where the name cannot be drawn whole (Startriage, Starboost Hex-7).
- Stardig's boom arm and bucket wheel are attached to the excavator; both boom segments were rotated from vertical instead of from horizontal.
- Cutaway views no longer leave things floating over the removed half: the name label and accent stripes stop at the cut edge, portholes on the removed half are cut away with the hull, and Stargarden's water jacket and grow shell are cut so its grow tiers are visible.
- 3D viewers open with the model in frame: cutaway interiors without their own camera views open on the overview instead of inside the hull (Starbay, Stargarage, Starmethane, Starox), low models open from above their ground plate (Startruck, Startube, Stardig, Startrack), and switching mode mid-animation no longer keeps the previous mode's camera.
- Cutaway views no longer clip the hull at the wrong place, so the name label stays on the wall that is left instead of floating beside the missing half, and interiors are visible.
- Interior contents are trimmed to the hull (an invisible cylinder is subtracted from every interior shape), so nothing pokes through the outer wall.
- Starburrow opens on a view of the whole buried module (its interior no longer has the ground disc in the way, and the surface mode has its own views); its transit render was removed.
- Camera views are measured from the craft itself, not from large ground plates around it, so views no longer land off the craft in models with a regolith or ground disc (Starburrow, Starmail, Starfusion, Starpotash and others); the render reference images use the same framing.
- Saved camera views for 20 cutaway interiors were in the wrong coordinates; they now look at the right deck, including the craft that are cut on the other side.

### Added
- Catalogue thumbnails for Startube, Starspin, Starcommons, Starmom, Starschool and Starvault, so their tiles no longer show a blank placeholder while they have no render.
- Docs pages with three or more sections show one "Have an idea? Spot an issue? Contribute!" line between two of them, at a position and wording fixed per page, that opens the page's source in GitHub's web editor; `hide_contribute: true` in front matter turns it off.
- Photoreal renders for 39 more module pages, plus Pinwheel and Starexo, and a `--primary` option on the render generator (`npm --prefix site run renders -- --primary --page=<pages>`) that makes only each page's first-mode render, not its other modes.
- A spin-gravity calculator on the Starspin and Starcarousel pages: change arm radius and rotation rate to see centripetal and resultant gravity (local gravity added as a vector), tilt, Coriolis acceleration, head-to-foot gradient and the RPM for 1 g or Mars gravity.
- Starcannon has a mass-driver calculator: set exit velocity, track length, block mass, array power and efficiency to see acceleration, shot time, energy per shot, recharge time, shots per day, water delivered per year and the block's stress margin against ice failure.
- An oxygen-supply calculator on the Starox page: set crew, EVA rate, buffer days and number of units to see oxygen demand, share of Starox capacity, units needed, water and hydrogen, electrical power at the rated draw, and buffer mass.
- A base power-budget calculator on the Starpower page: tick the modules in a base to see total peak and standby power, the Starpower units needed with a margin, and the surplus or shortfall; its per-module figures are checked against the module pages by a test.
- A shared calculator kit (`Calculator`, `RangeField`, `KpiGrid`, `Warnings`, `GraphPanel`, `SpecTable`, `Footnote`) with colour tokens checked for contrast in light and dark mode. The Starnose descent planner is rebuilt on it with no change in behaviour, and the Contributing page explains how to add a calculator.
- Starexo, the hexagonal docking frame, has its own page with a 3D model (one module, a docked pair, a ring of six): any module may wear it, and a pressurised module may add the standard lateral port (the Startube face) on each face so crew can walk between docked modules. The frame is built once in the shared model library, so any module model can use it.
- Donate buttons and one-line calls to donate: a navbar button, a band on the home page, a line at the foot of every docs page, and lines on the Welcome, Contributing and module catalogue pages. The link and the wording live in `site/src/donate.js`.
- Home page slideshow of the module renders, with a slow pan and zoom, captions linking to each module page, and pause/previous/next controls; static when the visitor prefers reduced motion.
- Deck floor plans on the Starlab, Starhospital and Staroffice pages, sectioned directly from their 3D models and drawn to scale.
- Yellow **Beta** badge in the navbar; its dropdown notes that the site is in early beta.
- The 3D viewer slowly orbits the model by itself after 3 s without input, starting from the current camera position. Any pointer, wheel or key input stops it. After 30 s without input the AI render fades back in over the model, and the orbit pauses while the render is fully opaque. The orbit stays off while the source editor is open, when the viewer is off screen, and with reduced-motion set.

## [0.1.0] — 2026-12-11

First release, for publication at **https://carefreeinv.com/moon/**.

### Added
- Public static site on GitHub Pages: every push to `main` is linted, tested, built and deployed by `.github/workflows/deploy-pages.yml`. No secrets or API keys are needed to build or view it.
- `/build-images` agent skill and `npm --prefix site run build-images`, which regenerate committed module artwork locally (missing-only; the paid Grok render step is skipped without `XAI_API_KEY`).
- Footer **Community** links: Contribute, GitHub repository (`carefreeinv/moon`) and Donate.
- Lint, format and test tooling: `npm run lint`, `npm run format`, `npm run format:check` at the repo root and in `site/`, plus `npm run test` (Vitest, OrbitalGraph suite).
- GitHub Actions workflows for pull-request lint/test/build and a weekly advisory dependency audit. All workflows take the Node version from `.node-version`.
- Health and readiness endpoints on the local Express server (`GET /_health`, `GET /_ready`) and structured request logging.
- 59 parametric JSCAD module models under `/models/`, each supporting exterior, interior and descent modes.
- Cache-aware asset generation that regenerates only missing or stale files.
- The 3D model viewer gains mode switching, named camera views and a live editable source tab.
- Interactive components: an orbital mechanics graph, a module catalogue grid and a nose-descent planner.
- 22 new module pages, a Mission Plan page and a Low Lunar Orbit section; all module docs are now MDX with an embedded 3D viewer.
- Contributor documentation: `CONTRIBUTING.md` (fork/PR workflow, local artwork regeneration) and `MODULE_SYSTEM.md`.
- Deploy runbook: `GITHUB_PAGES.md`.
- On-site Contributing page at `/docs/contributing` (sidebar + Welcome link). Footer **Contribute** now opens that page instead of a GitHub blob.
- Each 3D viewer shows its mode's Grok render over the model until you click, drag or scroll in it, or use its view, Edit or Pan controls. The mode arrows switch renders. Modes without a committed image look as before.
- `/regenerate-images` and `npm --prefix site run regenerate-images -- --page=<slug,…|*>` remake the renders of chosen pages, or all of them; `--dry-run` lists them without calling the API.
- Apache License 2.0 (`LICENSE`).
- `npm run test` checks that every module page's tags and Class line match `site/data/modules.js`.
- `npm run test` builds every 3D model in every mode its doc page can open it in, so a model that throws fails the tests.

### Changed
- Site canonical URL is `https://carefreeinv.com` with `baseUrl: '/moon/'` and `trailingSlash: false`; components resolve static asset paths through `useBaseUrl`.
- Pull-request CI now runs the site test suite and fails on test failures.
- `site` lint now also covers `server.js` and `lib/`.
- Agent fleet tools read `var/endpoints.yaml` (untracked) when present; the tracked `.anchor/scripts/endpoints.yaml` is now a placeholder example.
- `scripts/README.md` marks the Python mesh and docs codemods as already applied; do not re-run them.
- 3D models: every module a person walks into now has the same Startube port at the same height: a 2.0 m × 2.1 m hatch (it was 1.8 m high) with its sill 1.55 m above the regolith, and a landing and steps up to it. Several ports were several metres up or only painted discs, and Starcommons, Starmind and Starspin had none. In the modules whose interior view shows crew, the lowest deck is now level with the sill.
- 3D models: high doors can be reached. Starhopper's cargo hatch and Starevac's capsule hatch have a ladder and landing, Starbay's EVA hatch (now 2.1 m high, at the port sill) has steps, and Stargarage's vehicle door is down at the bay floor with a ramp.
- 3D models: one crew figure, 1.8 m in shirtsleeves and 2.0 m suited, replaces 16 copies.
- 3D interiors: furniture and walls no longer stand in the port doorways of
  Stargarden, Startheater, Starlab, Staroffice and Starworkshop.
- Starguard's ground is at its base; its steps and ports used to end 9 m above it.
- Render prompts ask the image model to add no people, which it drew far too
  large, and views set in orbit are no longer described as on the Moon.
- New renders for Starboost, Starnose and Starspin, and for some views of
  Starhome, Starburrow, Starpower, Starox, Stargarden and Starhospital.
  23 committed renders that showed the old shapes are removed; a page without a
  render shows its 3D model.
- Starbay's interior shows its parts in their own colours, with closed suit
  lockers instead of open racks.
- Starnose is redrawn as an Apollo-style escape tower: a low cap, an open lattice tower and eight canted thrusters near the tip, with no landing legs. Every Descent view that uses it shows the same stage, fitted down over the module's own roof, with equipment above the roof stowed. The game flies the same shape, and the page text and render prompts match.
- Starboost is now a short, flat-topped flying interstage: about 31 m tall in bare stainless steel, with no nose or heat shield and its grid fins mounted high. Its page describes aerobraking home and gives shorter stack lengths, and the Pinwheel ring is built from the same shorter bodies.
- The 3D viewer's Edit button now keeps the model on screen and opens its source in a floating panel over the right side (the bottom on narrow screens), with Run and close buttons and Esc to close. Recompiling or closing keeps your camera angle and zoom, and the mode, view, Pan and help controls stay available while editing.
- Every page with a 3D viewer gives the same hint: drag pans, scroll zooms, right-drag orbits, and the Edit button edits the model live.
- Renders are made for every viewer mode (148), from each mode's `imaginePrompt` and a snapshot of its model, in place of the 24 exterior prompts and thumbnail references. Existing images are kept until remade.
- Every paid render run now asks before calling the API, including `build-images` and `renders`; without a terminal it needs `--yes`.
- 32 process and sequence flows in the docs are Mermaid diagrams, in light and dark mode, instead of text drawn with box characters. Wide ones scroll sideways on small screens. Layout drawings and chemical equations stay as text.
- The local Express server (`npm start`) no longer asks for a username and password, and `AUTH_USER` / `AUTH_PASS` are no longer used.
- The home page has a short summary of the project, and its four cards sit in one row on wide screens (two or one on narrow ones).
- The 3D viewer only loads model sources from site-relative `/models/*.jscad.js` paths. Any other `sourceUrl` is refused with a console warning, because the fetched source is run as code.
- The viewer's Edit tab recompiles on Ctrl/Cmd+Enter or when you switch back to View. It no longer recompiles whenever the editor loses focus, which ran half-typed code.
- `site/data/modules.js` is now the single list of modules. The catalogue grid reads it, and `site/sidebars.js` builds each module entry with `mod('<id>')`, taking the label and filter tags from it. To add a module, see `MODULE_SYSTEM.md` and `CONTRIBUTING.md`. `npm run test` checks the manifest against the module pages.
- Removed the duplicate Startent entry from `site/data/modules.js`.
- The Starmom and Starschool pages, and the pages that reference them, describe the modules' equipment, capacity and deployment only.
- "StarNose" is spelled Starnose, like every other module.

### Fixed
- 3D interiors: crew figures stand on a deck instead of floating, sinking into it or passing through equipment, and the equipment rests on the same decks.
- MODULE_SYSTEM.md now gives the real steps for adding a 3D model (`site/static/models/`, the `MANIFEST` arrays in `generate-stl.js` and `generate-thumbnails.js`, `npm --prefix site run build-images`) and the real sidebar check (`node -c site/sidebars.js`), and no longer lists unbuilt manifest features.
- CONTRIBUTING.md now says the build's `prebuild` creates any missing SVG thumbnail, and advises formatting only changed files, since `npm run format` would rewrite many unrelated files.
- The module page template in MODULE_SYSTEM.md now includes front matter, the Class line and a working 3D viewer tag, so a copied page passes the manifest tests. Both contributing guides use a declared category in their tag example and give the same formatting advice.
- Starvault no longer carries the undeclared `commercial` tag. `npm run test` now fails if any module tag is not a declared category.
- In the game, the habitat stays on the ground after landing. It used to disappear as the landing stage separated.
- 3D viewer name labels wrap the module's own hull. Before, they floated off it, read mirrored through the model, circled the removed half of cutaways, and appeared on rovers and towers with nothing to hold them. Starnose (stacked) no longer puts its name on the habitat below, nor Startower on the Starboost carrying it.
- 3D viewer: each mode opens with its own camera view (it got the previous mode's, often inside a wall), and the model stays centred when it re-renders.
- 3D viewer: the previous/next arrows no longer move as names change length; a cut-off name shows in full on hover.
- Starcafe's weather-mast cross-arm sits on the mast instead of 25 m out to one side.
- The home page title, card titles and text are readable in light mode; they were dark on the page's dark background.
- The local Express server (`npm start` at the repo root) serves the site at `/moon/`. Before, scripts and styles came back as the home page, so the site loaded unstyled and without interactive parts. A path that is not in the build now returns 404.
- `npm --prefix site run renders` / `build-images` no longer re-renders (and re-bills) existing JPEGs when `site/static/img/grok-renders/.cache.json` is missing: they are adopted into the cache. A `.cache.json` that does not parse now stops the run.
- The render cache is saved after each successful render, and JPEGs and the cache are written via temp file + rename, so an interrupted run keeps what it paid for and never leaves a partial file.
- Renders retry only HTTP 429, server errors and failures to connect, honouring `Retry-After` up to 120 s. A request that may have reached the server is not repeated. A failed render makes the script exit 1, and error messages keep the HTTP status.
- Editing a module's render prompt keeps re-rendering it until a render succeeds, instead of keeping the old image after one failed attempt.
- Orbit diagrams (the OrbitalGraph component, e.g. on the Mission Plan page) now draw each ellipse with periapsis where the spacecraft passes it, draw transfer and approach arcs on the half the spacecraft actually flies, and point the spacecraft along its velocity. Before, ellipses were mirrored and the spacecraft pointed about 90° off its path.
- The lunar orbit insertion burn is marked at the approach periapsis, where it joins low lunar orbit, instead of at apoapsis.
- The Hohmann transfer animation continues around the arrival orbit from the arrival point instead of jumping to the far side.
- The module catalogue shows all 57 modules (it was missing 12) and tries every module's render and thumbnail before falling back to a placeholder, including images that fail while the page is still loading.
- The module catalogue page no longer describes a ✨ render button that the site does not have.
- Removed an unused Cloudflare Pages `_headers` file that described the site as private.
- The nose descent planner includes lunar gravity between gates. Its default profile touches down at about 0.5 m/s (it was 50 m/s). It warns when a phase's delta-v overshoots or the touchdown is faster than 3 m/s, instead of silently clamping. Altitude labels show the value actually used, and the page reports touchdown speed and the minimum gravity loss.
- The 3D model viewer (JscadViewer) releases its camera controls when it unmounts. Each module page visited no longer leaves a keyboard listener and the old viewer's camera and canvas behind.
- Switching the 3D viewer to Edit no longer squashes the camera to zero width.
- The Stardata page's 3D model opens in its Interior view again; it showed an error because one interior part passed a colour the model's helper could not read.
- The Starspin model places its sleeping pods 47 m from the rotation axis, as its page states (they were at 51.5 m).
- Starnose dimensions are consistent between the model and its page: the outer diameter at the skirt is 9.3 m.
- The Startruck page no longer repeats itself: two older drafts appended below the page have been removed.
- Each module's catalogue tile shows the same class as its page's **Class:** line, and each page's tags match the module list (Starbano is now also tagged ISRU; Starcannon is no longer tagged construction). Startower has a Class line.
- Links to the Pinwheel LLO station go to the Pinwheel page.
- In the Starboost-X seven-unit cluster, neighbouring units no longer pass
  through each other: grid fins fold flat, spacing grows so docking rings only
  touch, and the crew ports sit between the exoskeleton ribs.

### Removed
- `POST /api/imagine` (Grok Imagine proxy) and its rate limiter from the Express server. The site never generates images at request time.
- Memory usage from `GET /_health`.
- Unused dev dependencies: `jsdom`, `@vitejs/plugin-react`, `@rolldown/binding-linux-x64-gnu`.
- `CLOUDFLARE_DEPLOY.md` (Cloudflare Pages + Access runbook), replaced by `GITHUB_PAGES.md`.

[Unreleased]: https://github.com/carefreeinv/moon/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/carefreeinv/moon/releases/tag/v0.1.0
