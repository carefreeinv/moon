# Plan: Source and check every claim on modules/starcannon.mdx

- **Value:** high
- **Priority:** P3
- **Slug:** claims-audit-starcannon
- **Preferred models:** reasoner
- **Assignee:** ai
- **Depends on:** claims-sourcing-foundation

## Likely touch points
- `site/docs/modules/starcannon.mdx`
- `site/data/claims/starcannon.json`
- `site/data/sources/starcannon.json`
- `site/src/components/MassDriverCalculator/`

## Progress
- [ ] Step 1: List every claim
- [ ] Step 2: Recompute the numbers
- [ ] Step 3: Find and open sources
- [ ] Step 4: Correct the page
- [ ] Step 5: Independent check
- [ ] Done when holds

## Goal
Every factual and numeric claim on `modules/starcannon.mdx` is sourced, derived, labelled as assumption or speculation, corrected, or removed.

## Context read
- `site/docs/modules/starcannon.mdx`: its numeric statements, not the whole page
- Seed findings below are leads from that pass, not an audit

## Seed findings (leads; verify each before acting)
- Ballistic transit of ~4 minutes "for a Hohmann-arc": half a transfer orbit from the surface to 100 km is ~57 minutes. See the numbers in `claims-audit-pinwheel`; the arrival speed, sublimation loss and radar tracking all rest on this.
- Launching from the surface needs a perilune at or above ground and a kick or catch at apolune; an unguided block that misses returns to the surface. Analyse dispersion.
- Acceleration is given as 78 G and ~76 G; 1,750² / (2 × 2,000 m) is 78 g. Stress in a 1 m, 917 kg/m³ block is then ~0.70 MPa, against 0.55 and 0.6 on the page, so the 45× and 40× margins change.
- A 1 m³ block is 917 kg in one place and 1 tonne in another.
- 51 minutes between shots at 500 kW is exactly the block's kinetic energy (425 kWh): no losses and no sled mass.
- Ice strength at −150 °C, its behaviour under shock and in tension, and sublimation need sources.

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
| 1 | Read the page whole and list every claim, numeric or not, including tables, captions, alt text, diagrams and calculator defaults; start from `check-claims --report` | `site/data/claims/starcannon.json` | the report shows no uncovered numeric statement | reasoner |
| 2 | Recompute every derived number and test the reasoning; settle each seed finding with a verdict | `site/data/claims/starcannon.json` | each derived claim has a calculation the checker evaluates, or a script result recorded in its note | reasoner |
| 3 | Find and open a source for each factual claim; record where in it the fact is | `site/data/sources/starcannon.json`, `site/data/claims/starcannon.json` | every `sourced` claim names a source and location | reasoner |
| 4 | Correct the page, add footnotes and labels, and update any calculator, test or manifest entry that repeats a changed figure | `site/docs/modules/starcannon.mdx`, `site/src/components/MassDriverCalculator/`, `site/data/modules.js` | `npm --prefix site run check-claims`, `npm --prefix site test`, lint and build pass | reasoner |
| 5 | A fresh-context reasoner opens every cited source and redoes every calculation, trying to refute each claim; fix what fails | page, ledger, sources | review note lists each claim and the result; checker passes | reasoner |

## Risks
- Another page repeats a figure corrected here → list it in the Handoff for the group reconciliation plan; do not edit that page
- Infographic images carry old numbers → record them; re-rendering uses a paid service and needs the operator's go-ahead

## Escalation triggers
- A correction would change the design (module count, power supply, site choice, mission sequence, or whether a module works at all), not just a number → record the options in the ledger and Handoff, mark the claim `open`, ask the operator
- No web access, or a source cannot be opened → stop citing; mark the claim `unverified`, never cite from memory
- Verification fails twice on the same step → summarise and escalate a tier

## Done when
- The page has a ledger, passes the checker, and no claim is left without a class and verdict
- Every seed finding has a verdict in the ledger; `open` claims are listed in the Handoff
- `npm --prefix site test`, lint and build pass
