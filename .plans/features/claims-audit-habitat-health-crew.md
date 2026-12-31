# Plan: Reconcile the audited habitat, health, safety and crew-life pages with each other

- **Value:** high
- **Priority:** P7
- **Slug:** claims-audit-habitat-health-crew
- **Preferred models:** reasoner
- **Assignee:** ai
- **Depends on:** claims-audit-starhome, claims-audit-starburrow, claims-audit-startube, claims-audit-starspin, claims-audit-starcarousel, claims-audit-stargym, claims-audit-starhospital, claims-audit-startriage, claims-audit-starmind, claims-audit-starmorgue, claims-audit-starmom, claims-audit-starevac, claims-audit-starguard, claims-audit-starbay, claims-audit-starcafe, claims-audit-startheater, claims-audit-starcommons, claims-audit-starstudio, claims-audit-starschool, claims-audit-starcare, claims-audit-staroffice, claims-audit-starlab, claims-audit-starworkshop, claims-audit-starmail, claims-audit-stargov

## Likely touch points
- `site/data/claims/`
- `site/data/modules.js`
- `site/src/components/`
- `site/scripts/generate-infographics.js`

## Progress
- [ ] Step 1: Settle shared figures
- [ ] Step 2: Carry corrections across
- [ ] Step 3: List what stays open
- [ ] Done when holds

## Goal
The habitat, health, safety and crew-life pages agree with each other and with every calculator, diagram and manifest entry that repeats their figures.

## Context read
- The page audits it depends on; each page has its own plan and this one audits no page itself

## Constraints
- Follow the method and checker from `claims-sourcing-foundation`
- Needs web access. An executor without it must not claim this plan
- Cite only sources actually opened in the session, with the location of the fact; never cite from memory. If the source does not say it, the claim is not `sourced`
- Prefer primary sources: peer-reviewed papers, NASA/ESA/agency technical reports, standards, data sheets
- Recompute every number the page derives, from its stated inputs, in a script; never accept a figure because it looks plausible. Do long or multi-step calculations two independent ways
- Check logic as well as facts: units, orders of magnitude, directions (vectors), conclusions that do not follow, contradictions with other pages
- Label speculative technology and design choices as such in the page text instead of attaching a loosely related citation
- Research queries stay generic; put nothing about this project or its owner into a search

## Conventions
Docusaurus MDX pages, plain JavaScript, Vitest (`npm --prefix site test`). Small pure functions; no ASCII art; diagrams in Mermaid.

## Steps
| # | Task | Touches | Verify by | Route to |
|---|------|---------|-----------|----------|
| 1 | Give every figure used on more than one of these pages a shared quantity key, and settle disagreements by the better source | `site/data/claims/`, affected pages | the checker finds one value per key | reasoner |
| 2 | Carry corrections listed in the page Handoffs into other pages, calculators, `site/data/modules.js`, Mermaid blocks and infographic prompts | as listed in the Handoffs | `npm --prefix site test`, lint and build pass | reasoner |
| 3 | Collect `open` claims and images needing a paid re-render for the operator | Handoff | list present, with options for each | reasoner |

## Risks
- Settling one figure breaks a derived one → rerun every calculation after each change

## Escalation triggers
- A correction would change the design (module count, power supply, site choice, mission sequence, or whether a module works at all), not just a number → record the options in the ledger and Handoff, mark the claim `open`, ask the operator
- No web access, or a source cannot be opened → stop citing; mark the claim `unverified`, never cite from memory
- Verification fails twice on the same step → summarise and escalate a tier

## Done when
- Shared figures have one value across these pages and the checker passes
- Open claims and stale images are listed in the Handoff
- `npm --prefix site test`, lint and build pass
