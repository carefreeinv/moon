# Plan: Claim ledger, source registry and checker for sourced, logic-checked pages

- **Value:** high
- **Priority:** P2
- **Slug:** claims-sourcing-foundation
- **Preferred models:** reasoner
- **Assignee:** ai
- **Depends on:** none

## Likely touch points
- `site/scripts/check-claims.js` — new checker
- `site/scripts/__tests__/claims.test.js` — runs it in the existing test gate
- `site/data/claims/`, `site/data/sources/` — new ledgers and source registries
- `site/docs/contributing.mdx` — sourcing rules
- `site/package.json` — `check-claims` script

## Progress
- [x] Step 1: Write the rules
- [x] Step 2: Build the checker
- [x] Step 3: Report mode
- [x] Step 4: Pilot one page
- [x] Done when holds

## Goal
Any page can be marked audited, after which the test suite fails if a quantitative claim on it has no ledger entry, a citation is broken, its arithmetic is wrong or it disagrees with another audited page.

## Context read
- `site/docs/` has 7 top-level pages and 56 module-folder pages, about 95,000 words; no footnotes or source list was found by grep
- `site/package.json` scripts (`vitest run`, `eslint src scripts lib server.js`)
- `site/src/components/PowerBudgetCalculator/powerRow.js` parses power figures from page tables, so page edits can affect it

## Seed findings (checked by rough arithmetic while drafting; re-verify)
- `starox.mdx`: ~2.5 kg O₂/h means ~0.32 kg H₂/h. At an assumed ~55 kWh per kg H₂ for PEM electrolysis (unsourced) that is ~17 kW, against the page's ~150 kWe. `oxygen.js` repeats it as `STAROX_RATED_KW = 150`.

## Constraints
- Citations are GFM footnotes in the page (`[^source-id]`), so readers see them; confirm they render in the built site
- Source entry: id, authors, title, venue, year, DOI or URL, kind (peer-reviewed, agency report, standard, vendor, news), date accessed, and where in the source the fact is (page, table or section)
- One source file per audit (`site/data/sources/<audit>.json`) so parallel audits do not conflict; ids unique across files
- Claim entry: exact quote from the page, class (`sourced`, `derived`, `assumption`, `speculative`), verdict (`holds`, `corrected`, `removed`, `open`, `unverified`), source ids, optional calculation (expression, expected value, tolerance), optional shared quantity key
- Enforcement applies only to pages that have a ledger, so the tree stays green while audits land one at a time
- The gate runs offline; link checking is a separate opt-in command
- Do not use `eval` on unchecked text: the calculation field accepts numbers, operators and parentheses only

## Conventions
Docusaurus MDX pages, plain JavaScript, Vitest (`npm --prefix site test`). Small pure functions; no ASCII art; diagrams in Mermaid.

## Steps
| # | Task | Touches | Verify by | Route to |
|---|------|---------|-----------|----------|
| 1 | Write the sourcing and logic-check method: claim classes, verdicts, acceptable sources (primary before secondary), how fiction and design choices are labelled, and how a reader sees an assumption or speculation | `site/docs/contributing.mdx` | `npm --prefix site run build` passes and the section renders | reasoner |
| 2 | Checker: ledger and source schema; every number-with-unit on an audited page falls inside a ledger quote; each quote still exists on the page; `sourced` claims have a footnote whose text carries the registry DOI or URL; calculations evaluate within tolerance; a shared quantity key has one value across ledgers | `site/scripts/check-claims.js`, `site/scripts/__tests__/claims.test.js`, `site/package.json` | tests cover one failing fixture for each rule and one passing page; `npm --prefix site test` | reasoner |
| 3 | `check-claims --report <page>` lists uncovered numeric statements for a page without a ledger, to give auditors a worklist | same files | run it on `docs/modules/starox.mdx`; its ~150 kWe and ~60 kg/day rows appear | reasoner |
| 4 | Audit `starox.mdx` end to end as the worked example (see Seed findings) | `site/docs/modules/starox.mdx`, `site/data/claims/starox.json`, `site/data/sources/pilot.json`, `site/src/components/OxygenSupplyCalculator/oxygen.js`, `site/src/components/PowerBudgetCalculator/` | `npm --prefix site run check-claims`, `npm --prefix site test`, lint and build all pass | reasoner |

## Risks
- Number detection misses claims written in words or without units → auditors also read the page whole; the checker is a floor, not proof
- A ledger shows a citation exists, not that it supports the claim → each audit has a fresh-context source check

## Escalation triggers
- A correction would change the design (module count, power supply, site choice, mission sequence), not just a number → record the options in the ledger and Handoff, mark the claim `open`, ask the operator
- No web access, or a source cannot be opened → stop citing; mark the claim `unverified`, never cite from memory
- Verification fails twice on the same step → summarise and escalate a tier

## Done when
- `npm --prefix site test`, `npm --prefix site run lint` and `npm --prefix site run build` pass
- The checker fails on each fixture defect and passes on the pilot page
- `starox.mdx` has visible footnotes and every numeric claim on it has a ledger entry

## Handoff
handed to /review 2026-12-30: branch `feature/claims-sourcing-foundation`, commit `0416f03`. Not yet done: an independent check that each source on the Starox page supports its claim.

## Review notes
2026-12-30: an independent critic opened the Starox sources, redid the arithmetic and attacked the checker. Verdict: REVISE.

Fixed in `429e4f3` on `feature/claims-sourcing-foundation` (tests, lint, build and `check-claims` pass; the fixes have not had a second independent review):
- EVA oxygen uses the lunar table: 0.55 kg per person for 6 hours, not 0.5.
- The 48-hour hydrogen store covers gross demand: 330 kg, not 165.
- Starpotash and Starlox are no longer treated as available in Phase 1.
- Design choices are labelled as such, and every source footnote says where in the source the fact is.
- The checker catches the false passes the critic found: missed units and money, ambiguous quotes, figures in notes, empty calculations, wide tolerances, similar links, mismatched units and malformed files.

Open design questions, marked on the page:
- Starox (Flight 12) needs Starwater (Flight 13): swap the flights, or start on imported purified water.
- No module makes the acid that regenerates the cation resin.

Left to other pages' audits:
- Starlox: 50 kWh per kg of LOX does not fit Starox's ~7 kWh per kg of oxygen, and its stated daily output may not supply the hydrogen Starmethane needs.
- Mission plan: says Starox "closes atmosphere loop"; Starox now says it does not.
- Starhelium: sends hydrogen to Starox, which Starox does not mention.

2026-12-30: approved by the operator in /review; merged to `dev` and `main`.
