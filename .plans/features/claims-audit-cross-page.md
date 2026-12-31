# Plan: Audit front-page and summary claims and check the site agrees with itself

- **Value:** high
- **Priority:** P8
- **Slug:** claims-audit-cross-page
- **Preferred models:** reasoner
- **Assignee:** ai
- **Depends on:** claims-audit-intro, claims-audit-game, claims-audit-contributing, claims-audit-modules-index, claims-audit-flight-orbital, claims-audit-site-isru, claims-audit-power-life-support, claims-audit-habitat-health-crew

## Likely touch points
- `site/data/modules.js`
- `docs/blog/`
- `README.md`

## Progress
- [ ] Step 1: Audit text outside the docs pages
- [ ] Step 2: Logic across pages
- [ ] Step 3: Require ledgers
- [ ] Step 4: Publish the state
- [ ] Done when holds

## Goal
Summary pages repeat only what the audited detail pages support, and the whole site is logically consistent.

## Context read
- `site/docs/intro.md` (lunar ice paragraph)
- `site/sidebars.js`, `site/data/modules.js`

## Seed findings (leads; verify each before acting)
- Cabin pressure is 70 kPa on `starhome.mdx` and 101 kPa on `stargarage.mdx`; it drives prebreathe, structure and gas losses everywhere.
- Power: Starpower's 200 to 500 kW a unit against Starlox, Starmethane, Starhelium and Starforge, each in the hundreds of kW, plus storage for dark spells.
- Propellant: 1,000 t per Starboost load against tens of tonnes a month produced.
- KOH for Starcrete, water for everything, and ³He supply against Starfusion demand.
- Moon to LLO, NRHO and Mars ΔV figures recur on several pages.

## Constraints
- Follow the method and checker from `claims-sourcing-foundation`
- Cite only sources actually opened in the session, with the location of the fact; never cite from memory. If the source does not say it, the claim is not `sourced`
- Prefer primary sources: peer-reviewed papers, NASA/ESA/agency technical reports, standards, data sheets
- Check logic as well as facts: units, arithmetic, orders of magnitude, conclusions that do not follow from their premises, and contradictions with other pages
- Show derivations in the ledger's calculation field; correct the page when the arithmetic disagrees with it
- Label speculative technology and design choices as such in the page text instead of attaching a loosely related citation
- Research queries stay generic; put nothing about this project or its owner into a search

## Conventions
Docusaurus MDX pages, plain JavaScript, Vitest (`npm --prefix site test`). Small pure functions; no ASCII art; diagrams in Mermaid.

## Steps
| # | Task | Touches | Verify by | Route to |
|---|------|---------|-----------|----------|
| 1 | Audit manifest text, blog and README against the audited pages (the docs pages have their own plans) | `site/data/modules.js`, `docs/blog/`, `README.md` | every figure there matches a ledger entry | reasoner |
| 2 | Check mission-plan sequencing (nothing depends on a module that has not yet landed), dependency loops, and supply against demand for power, oxygen, water, propellant and crew berths, using the audited figures | `site/data/claims/`, affected pages | each balance is a calculation entry the checker evaluates | reasoner |
| 3 | Make the checker fail for any page under `site/docs/` without a ledger, so new pages cannot skip sourcing | `site/scripts/check-claims.js`, its test | a fixture page without a ledger fails; `npm --prefix site test` | reasoner |
| 4 | Add a short sources-and-assumptions note for readers saying what the classes mean and what remains open | `site/docs/intro.md` or a new page | `npm --prefix site run build` | reasoner |

## Risks
- Balances may show the base does not close (too little power or water) → report it with numbers; the design decision is the operator's

## Escalation triggers
- A correction would change the design (module count, power supply, site choice, mission sequence), not just a number → record the options in the ledger and Handoff, mark the claim `open`, ask the operator
- No web access, or a source cannot be opened → stop citing; mark the claim `unverified`, never cite from memory
- Verification fails twice on the same step → summarise and escalate a tier

## Done when
- Every page under `site/docs/` has a ledger and the checker enforces that
- `npm --prefix site test`, lint and build pass
- Open claims and failed balances are listed in the Handoff
