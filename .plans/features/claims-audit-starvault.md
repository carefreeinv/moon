# Plan: Source and check every claim on modules/starvault.mdx

- **Value:** high
- **Priority:** P3
- **Slug:** claims-audit-starvault
- **Preferred models:** reasoner
- **Assignee:** ai
- **Depends on:** claims-sourcing-foundation

## Likely touch points
- `site/docs/modules/starvault.mdx`
- `site/data/claims/starvault.json`
- `site/data/sources/starvault.json`

## Progress
- [ ] Step 1: List every claim
- [ ] Step 2: Recompute the numbers
- [ ] Step 3: Find and open sources
- [ ] Step 4: Correct the page
- [ ] Step 5: Independent check
- [ ] Done when holds

## Goal
Every factual and numeric claim on `modules/starvault.mdx` is sourced, derived, labelled as assumption or speculation, corrected, or removed.

## Context read
- `site/docs/modules/starvault.mdx`: its numeric statements, not the whole page
- Seed findings below are leads from that pass, not an audit

## Seed findings (leads; verify each before acting)
- Malapert is given as 89.0°S and ~100 km away. One degree is ~30 km on the Moon, so 89°S is ~30 km from the pole; the distance and the latitude cannot both be right.
- Called the surveyed vicinity of Chandrayaan-3, understood to have landed near 69°S.
- 85.5°S is called 400 km from the pole; it is ~136 km.
- A 240 kWh battery at 500 kWe lasts 29 minutes. Three dark days need 36,000 kWh; even 8% of one day needs 960 kWh.
- Earth "permanently ~1° above the horizon": libration in latitude moves it by several degrees, so it sets for part of each month at 89°S.
- 850 W/m² at 350 K is right only for emissivity 1 with no solar or surface heating; "no coolant" leaves no way to move 500 kW from racks to panels.
- Particle event warning of 10 to 30 minutes, and $50 to 120M a year, need sources or labels.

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
| 1 | Read the page whole and list every claim, numeric or not, including tables, captions, alt text, diagrams and calculator defaults; start from `check-claims --report` | `site/data/claims/starvault.json` | the report shows no uncovered numeric statement | reasoner |
| 2 | Recompute every derived number and test the reasoning; settle each seed finding with a verdict | `site/data/claims/starvault.json` | each derived claim has a calculation the checker evaluates, or a script result recorded in its note | reasoner |
| 3 | Find and open a source for each factual claim; record where in it the fact is | `site/data/sources/starvault.json`, `site/data/claims/starvault.json` | every `sourced` claim names a source and location | reasoner |
| 4 | Correct the page, add footnotes and labels, and update any calculator, test or manifest entry that repeats a changed figure | `site/docs/modules/starvault.mdx`, `site/data/modules.js` | `npm --prefix site run check-claims`, `npm --prefix site test`, lint and build pass | reasoner |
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
